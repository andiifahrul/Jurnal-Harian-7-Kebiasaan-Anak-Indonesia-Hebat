import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, GraduationCap, Loader2, Lock, Mail } from 'lucide-react';
import { getCurrentTeacherSession, signInTeacher } from '../lib/journalService';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import { DEMO_TEACHERS } from '../lib/demoData';

export default function TeacherLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getCurrentTeacherSession().then((session) => {
      if (session) navigate('/dashboard', { replace: true });
    });
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signInTeacher(email, password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Gagal masuk. Periksa kembali email dan kata sandi.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAccount = (teacher) => {
    setEmail(teacher.email);
    setPassword(teacher.password);
    setError('');
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-gradient-to-b from-emerald-50 to-slate-100 px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Jurnal Siswa</span>
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900">
                Portal Wali Kelas & Admin
              </h1>
              <p className="text-xs text-slate-500">SMP Negeri 7 Bulukumba</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Email Guru / Admin
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@smpn7bulukumba.sch.id"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Masuk ke Dashboard</span>
            </button>
          </form>

          {!isSupabaseConfigured && (
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-3.5">
              <p className="mb-2 text-xs font-bold text-amber-900">
                Akun Uji Coba (Mode Demo Lokal):
              </p>
              <div className="space-y-1.5">
                {DEMO_TEACHERS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => fillDemoAccount(t)}
                    className="flex w-full items-center justify-between rounded-lg bg-white px-2.5 py-1.5 text-left text-[11px] text-slate-700 shadow-xs transition hover:bg-emerald-50"
                  >
                    <span className="font-semibold">{t.full_name}</span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
                      {t.role === 'admin' ? 'Semua Kelas' : `Kelas ${t.classes.join(', ')}`}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
