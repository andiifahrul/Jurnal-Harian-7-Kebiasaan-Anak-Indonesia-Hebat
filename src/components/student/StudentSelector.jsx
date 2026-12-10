import { UserCheck } from 'lucide-react';

export default function StudentSelector({
  students,
  selectedClass,
  selectedStudentId,
  onSelectClass,
  onSelectStudent,
}) {
  const classes = [...new Set(students.map((s) => s.class_name))].sort();
  const filteredStudents = selectedClass
    ? students.filter((s) => s.class_name === selectedClass)
    : [];
  const activeStudent = students.find((s) => s.id === selectedStudentId);

  return (
    <section className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-emerald-800">
          <UserCheck className="h-5 w-5 text-emerald-600" />
          <h2 className="text-sm font-bold uppercase tracking-wide">Identitas Siswa</h2>
        </div>
        {activeStudent && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            {activeStudent.display_name || activeStudent.full_name} · Kelas {activeStudent.class_name}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Pilih Kelas
          </label>
          <select
            value={selectedClass}
            onChange={(e) => onSelectClass(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
          >
            <option value="">-- Pilih Kelas --</option>
            {classes.map((cls) => (
              <option key={cls} value={cls}>
                Kelas {cls}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Pilih Nama Lengkap Siswa
          </label>
          <select
            value={selectedStudentId}
            disabled={!selectedClass}
            onChange={(e) => onSelectStudent(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="">
              {selectedClass ? '-- Pilih Nama Siswa --' : 'Pilih kelas terlebih dahulu'}
            </option>
            {filteredStudents.map((student) => (
              <option key={student.id} value={student.id}>
                {student.full_name}
                {student.display_name ? ` (${student.display_name})` : ''}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
}
