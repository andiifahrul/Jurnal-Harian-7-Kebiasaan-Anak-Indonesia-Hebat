import { STUDY_SUBJECTS } from '../../lib/constants';

export default function HabitStudy({ selectedSubjects, onChange }) {
  const getSubjectEntry = (name) =>
    selectedSubjects.find((item) => item.subject_name === name);

  const toggleSubject = (name) => {
    if (getSubjectEntry(name)) {
      onChange(selectedSubjects.filter((item) => item.subject_name !== name));
    } else {
      onChange([
        ...selectedSubjects,
        { subject_name: name, custom_subject_name: '', topic_notes: '' },
      ]);
    }
  };

  const updateSubjectField = (name, field, value) => {
    onChange(
      selectedSubjects.map((item) =>
        item.subject_name === name ? { ...item, [field]: value } : item
      )
    );
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-indigo-600">05 📚 KEBIASAAN KELIMA</span>
          <h3 className="text-base font-bold text-slate-900">Gemar Belajar</h3>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
          Pilih mapel & isi materi
        </span>
      </div>
      <p className="mb-3 text-xs text-slate-500">
        Centang mata pelajaran yang kamu pelajari hari ini, lalu tuliskan materinya:
      </p>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {STUDY_SUBJECTS.map((subject) => {
          const entry = getSubjectEntry(subject);
          const checked = Boolean(entry);

          return (
            <div
              key={subject}
              className={`rounded-xl border p-3 transition ${
                checked
                  ? 'border-indigo-400 bg-indigo-50/70'
                  : 'border-slate-200 bg-slate-50 hover:border-indigo-200'
              }`}
            >
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleSubject(subject)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-sm font-semibold text-slate-800">{subject}</span>
              </label>

              {checked && (
                <div className="mt-2.5 space-y-2 pl-6">
                  {subject === 'Lainnya' && (
                    <input
                      type="text"
                      value={entry.custom_subject_name || ''}
                      onChange={(e) =>
                        updateSubjectField(subject, 'custom_subject_name', e.target.value)
                      }
                      placeholder="Nama pelajaran / kegiatan lainnya..."
                      className="w-full rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-indigo-500"
                    />
                  )}
                  <input
                    type="text"
                    value={entry.topic_notes || ''}
                    onChange={(e) =>
                      updateSubjectField(subject, 'topic_notes', e.target.value)
                    }
                    placeholder="Materi yang dipelajari hari ini..."
                    className="w-full rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-indigo-500"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
