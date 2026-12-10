import { formatShortDate } from '../../lib/dateUtils';
import { parseAnswerNotes } from '../../lib/questionUtils';

export function formatAnswerDisplay(journal, question) {
  const ans = (journal.answers || []).find((a) => a.question_id === question.id);
  if (!ans) return '-';

  const parsedNotes = parseAnswerNotes(ans.notes);
  const parts = [];

  if (Array.isArray(ans.answer_values) && ans.answer_values.length > 0) {
    const formattedValues = ans.answer_values.map((val) => {
      let label =
        val.toLowerCase().includes('lainnya') && parsedNotes.customLabel
          ? `${val}: ${parsedNotes.customLabel}`
          : val;

      const subs = parsedNotes.subSelections?.[val];
      if (Array.isArray(subs) && subs.length > 0) {
        const subText = subs
          .map((s) =>
            s.toLowerCase().includes('lainnya') && parsedNotes.subCustom?.[val]
              ? `${s}: ${parsedNotes.subCustom[val]}`
              : s
          )
          .join(', ');
        label = `${label} [${subText}]`;
      }

      const detail = parsedNotes.perOption?.[val];
      return detail ? `${label} (${detail})` : label;
    });
    parts.push(formattedValues.join('; '));
  }

  if (ans.answer_text?.trim()) {
    parts.push(ans.answer_text.trim());
  }
  if (parsedNotes.general?.trim()) {
    parts.push(`[Catatan: ${parsedNotes.general.trim()}]`);
  }
  return parts.length > 0 ? parts.join(' ') : '-';
}

export default function RawDataTable({ journals, questions }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-extrabold text-slate-900">
          Data Mentah Harian Siswa
        </h2>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          {journals.length} catatan
        </span>
      </div>

      {journals.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">
          Belum ada data jurnal pada rentang tanggal dan filter yang dipilih.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="whitespace-nowrap px-3 py-2.5 font-bold">Tanggal</th>
                <th className="whitespace-nowrap px-3 py-2.5 font-bold">Nama Siswa</th>
                <th className="whitespace-nowrap px-3 py-2.5 font-bold">Kelas</th>
                {questions.map((q) => (
                  <th key={q.id} className="min-w-[150px] px-3 py-2.5 font-bold">
                    {q.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {journals.map((j) => (
                <tr key={j.id} className="hover:bg-slate-50/80">
                  <td className="whitespace-nowrap px-3 py-2.5 font-medium">
                    {formatShortDate(j.journal_date)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 font-semibold text-slate-900">
                    {j.student?.full_name || '-'}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                      {j.student?.class_name || '-'}
                    </span>
                  </td>
                  {questions.map((q) => (
                    <td key={q.id} className="px-3 py-2.5">
                      {formatAnswerDisplay(j, q)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
