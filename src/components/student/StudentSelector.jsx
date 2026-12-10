import { useMemo, useState } from 'react';
import { Check, Search, Users } from 'lucide-react';

export default function StudentSelector({
  students,
  selectedClass,
  selectedStudentId,
  onSelectClass,
  onSelectStudent,
}) {
  const [search, setSearch] = useState('');

  const classes = useMemo(
    () => [...new Set(students.map((s) => s.class_name))].sort(),
    [students]
  );

  const classCounts = useMemo(() => {
    const map = {};
    students.forEach((s) => {
      map[s.class_name] = (map[s.class_name] || 0) + 1;
    });
    return map;
  }, [students]);

  const filteredStudents = useMemo(() => {
    if (!selectedClass) return [];
    const q = search.trim().toLowerCase();
    return students.filter(
      (s) =>
        s.class_name === selectedClass &&
        (!q ||
          s.full_name.toLowerCase().includes(q) ||
          (s.display_name && s.display_name.toLowerCase().includes(q)))
    );
  }, [students, selectedClass, search]);

  return (
    <div className="space-y-4">
      {/* Langkah 1: Kartu Pilih Kelas */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex items-center gap-2">
          <span className="inline-flex h-6 min-w-[26px] items-center justify-center rounded-lg bg-emerald-100 px-1.5 text-xs font-extrabold text-emerald-800">
            1
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">Pilih Kelasmu</h2>
            <p className="text-[11px] text-slate-500">Ketuk kartu kelas di bawah ini</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {classes.map((cls) => {
            const active = selectedClass === cls;
            return (
              <button
                key={cls}
                type="button"
                onClick={() => {
                  setSearch('');
                  onSelectClass(cls);
                }}
                className={`relative flex flex-col items-start rounded-2xl border p-3.5 text-left transition active:scale-[0.98] ${
                  active
                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-emerald-300 hover:bg-emerald-50/60'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-lg">🏫</span>
                  {active && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-emerald-700">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
                <p className="mt-2 text-base font-extrabold">Kelas {cls}</p>
                <p
                  className={`text-[11px] font-medium ${
                    active ? 'text-emerald-100' : 'text-slate-500'
                  }`}
                >
                  {classCounts[cls] || 0} siswa
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Langkah 2: Kartu Pilih Nama Siswa */}
      {selectedClass && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-6 min-w-[26px] items-center justify-center rounded-lg bg-emerald-100 px-1.5 text-xs font-extrabold text-emerald-800">
                2
              </span>
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">
                  Pilih Namamu (Kelas {selectedClass})
                </h2>
                <p className="text-[11px] text-slate-500">
                  Ketuk kartu namamu untuk melanjutkan
                </p>
              </div>
            </div>
          </div>

          {students.filter((s) => s.class_name === selectedClass).length > 6 && (
            <div className="relative mb-3">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari namamu..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
          )}

          {filteredStudents.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500">
              <Users className="mx-auto mb-1.5 h-6 w-6 text-slate-300" />
              Nama tidak ditemukan.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {filteredStudents.map((student) => {
                const active = selectedStudentId === student.id;
                const initial = (student.full_name || '?').charAt(0).toUpperCase();
                return (
                  <button
                    key={student.id}
                    type="button"
                    onClick={() => onSelectStudent(student.id)}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-3 text-left transition active:scale-[0.98] ${
                      active
                        ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-500/30'
                        : 'border-slate-200 bg-slate-50 hover:border-emerald-300 hover:bg-emerald-50/40'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${
                          active
                            ? 'bg-emerald-600 text-white'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {initial}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {student.full_name}
                        </p>
                        {student.display_name && (
                          <p className="truncate text-[11px] text-slate-500">
                            Panggilan: {student.display_name}
                          </p>
                        )}
                      </div>
                    </div>

                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                        active
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
