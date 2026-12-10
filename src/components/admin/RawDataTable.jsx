import { useState } from 'react';
import { Trash2 } from 'lucide-react';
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

export default function RawDataTable({ journals, questions, onDeleteJournal }) {
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const handleDelete = async (j) => {
    if (
      !window.confirm(
        `Hapus jawaban jurnal "${j.student?.full_name || 'Siswa'}" tanggal ${formatShortDate(
          j.journal_date
        )}?`
      )
    ) {
      return;
    }
    setDeleteError('');
    setDeletingId(j.id);
    try {
      await onDeleteJournal?.(j.id);
    } catch (err) {
      setDeleteError(err.message || 'Gagal menghapus jawaban siswa.');
    } finally {
      setDeletingId(null);
    }
  };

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

      {deleteError && (
        <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          {deleteError}
        </div>
      )}

      {journals.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">
          Belum ada data jurnal pada rentang tanggal dan filter yang dipilih.
        </p>
      ) : (
        <>
          {/* Tampilan Kartu Mobile */}
          <div className="space-y-3 md:hidden">
            {journals.map((j) => (
              <div
                key={j.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs"
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {j.student?.full_name || '-'}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {formatShortDate(j.journal_date)} · Kelas{' '}
                      <span className="font-semibold text-emerald-700">
                        {j.student?.class_name || '-'}
                      </span>
                    </p>
                  </div>
                  {onDeleteJournal && (
                    <button
                      type="button"
                      disabled={deletingId === j.id}
                      onClick={() => handleDelete(j)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>

                <div className="space-y-1 border-t border-slate-200 pt-2">
                  {questions.map((q) => (
                    <p key={q.id} className="text-slate-700">
                      <span className="font-semibold text-slate-900">{q.title}:</span>{' '}
                      {formatAnswerDisplay(j, q)}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Tampilan Tabel Desktop */}
          <div className="hidden overflow-x-auto md:block">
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
                  {onDeleteJournal && (
                    <th className="whitespace-nowrap px-3 py-2.5 text-right font-bold">
                      Aksi
                    </th>
                  )}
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
                    {onDeleteJournal && (
                      <td className="whitespace-nowrap px-3 py-2.5 text-right">
                        <button
                          type="button"
                          disabled={deletingId === j.id}
                          onClick={() => handleDelete(j)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                          title="Hapus jawaban"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Hapus</span>
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
