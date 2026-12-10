import { useState } from 'react';
import { Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { createStudent, deleteStudent, updateStudent } from '../../lib/journalService';

export default function ManageStudentsPanel({
  students,
  allowedClasses,
  isAdmin,
  onChanged,
}) {
  const [editingId, setEditingId] = useState(null);
  const [fullName, setFullName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [className, setClassName] = useState(allowedClasses[0] || '');
  const [nis, setNis] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setFullName('');
    setDisplayName('');
    setClassName(allowedClasses[0] || '');
    setNis('');
    setError('');
  };

  const startEdit = (student) => {
    setEditingId(student.id);
    setFullName(student.full_name);
    setDisplayName(student.display_name || '');
    setClassName(student.class_name);
    setNis(student.nis || '');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || !className.trim()) {
      setError('Nama lengkap dan kelas wajib diisi.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = {
        full_name: fullName,
        display_name: displayName,
        class_name: className,
        nis,
      };
      if (editingId) {
        await updateStudent(editingId, payload);
      } else {
        await createStudent(payload);
      }
      resetForm();
      await onChanged();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan data siswa.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (student) => {
    if (!window.confirm(`Hapus siswa "${student.full_name}" dari Kelas ${student.class_name}?`)) {
      return;
    }
    try {
      await deleteStudent(student.id);
      if (editingId === student.id) resetForm();
      await onChanged();
    } catch (err) {
      setError(err.message || 'Gagal menghapus siswa.');
    }
  };

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-900">
            {editingId ? 'Edit Data Siswa' : 'Tambah Siswa Baru'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200"
            >
              <X className="h-3.5 w-3.5" />
              Batal Edit
            </button>
          )}
        </div>

        {error && (
          <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Nama Lengkap Siswa *
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Contoh: Ahmad Fauzan"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Nama Panggilan
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Opsional"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Kelas *
            </label>
            {!isAdmin && allowedClasses.length > 0 ? (
              <select
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:bg-white"
              >
                {allowedClasses.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                required
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                placeholder="Contoh: 7A"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm uppercase outline-none focus:border-emerald-500 focus:bg-white"
              />
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              NIS (Opsional)
            </label>
            <input
              type="text"
              value={nis}
              onChange={(e) => setNis(e.target.value)}
              placeholder="Contoh: 202607001"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-5">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              <span>{editingId ? 'Simpan Perubahan Siswa' : 'Tambah Siswa'}</span>
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-extrabold text-slate-900">
            Daftar Siswa ({students.length})
          </h3>
        </div>

        {students.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Belum ada data siswa. Silakan tambahkan siswa melalui formulir di atas.
          </p>
        ) : (
          <>
            {/* Tampilan Kartu Mobile */}
            <div className="space-y-2.5 md:hidden">
              {students.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {s.full_name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Kelas <span className="font-semibold text-emerald-700">{s.class_name}</span>
                      {s.display_name ? ` · ${s.display_name}` : ''}
                      {s.nis ? ` · NIS ${s.nis}` : ''}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(s)}
                      className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600"
                      title="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(s)}
                      className="rounded-lg border border-rose-200 bg-white p-2 text-rose-600"
                      title="Hapus"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Tampilan Tabel Desktop */}
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-3 py-2.5 font-bold">No</th>
                    <th className="px-3 py-2.5 font-bold">Nama Lengkap</th>
                    <th className="px-3 py-2.5 font-bold">Panggilan</th>
                    <th className="px-3 py-2.5 font-bold">Kelas</th>
                    <th className="px-3 py-2.5 font-bold">NIS</th>
                    <th className="px-3 py-2.5 text-right font-bold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {students.map((s, idx) => (
                    <tr key={s.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2.5">{idx + 1}</td>
                      <td className="px-3 py-2.5 font-semibold text-slate-900">{s.full_name}</td>
                      <td className="px-3 py-2.5">{s.display_name || '-'}</td>
                      <td className="px-3 py-2.5">
                        <span className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                          {s.class_name}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 font-mono">{s.nis || '-'}</td>
                      <td className="px-3 py-2.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEdit(s)}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                            title="Edit"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(s)}
                            className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                            title="Hapus"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
