import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardX, Loader2, Users } from 'lucide-react';
import { formatIndonesianDate, getWitaDateString } from '../lib/dateUtils';
import {
  fetchActiveQuestions,
  fetchActiveStudents,
  fetchTodayJournalCount,
  submitDailyJournal,
} from '../lib/journalService';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import StudentSelector from '../components/student/StudentSelector';
import DynamicQuestionCard from '../components/student/DynamicQuestionCard';

export default function StudentJournalPage() {
  const todayWita = getWitaDateString();
  const formattedToday = formatIndonesianDate(todayWita);

  const [students, setStudents] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loadingInitial, setLoadingInitial] = useState(true);

  const [selectedClass, setSelectedClass] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [hasStarted, setHasStarted] = useState(false);
  const [answersMap, setAnswersMap] = useState({});
  const [loadingExisting, setLoadingExisting] = useState(false);
  const [todayCount, setTodayCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([fetchActiveStudents(), fetchActiveQuestions()])
      .then(([studentList, questionList]) => {
        if (!active) return;
        setStudents(studentList);
        setQuestions(questionList);
      })
      .catch((err) => {
        if (active) setSubmitError(err.message || 'Gagal memuat data.');
      })
      .finally(() => {
        if (active) setLoadingInitial(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleQuestions = selectedClass
    ? questions.filter((q) => !q.class_name || q.class_name === selectedClass)
    : questions;

  const activeStudent = students.find((s) => s.id === selectedStudentId);

  useEffect(() => {
    if (!selectedStudentId) {
      setAnswersMap({});
      setTodayCount(0);
      return;
    }

    let active = true;
    setLoadingExisting(true);
    setSuccessMsg('');
    setErrors({});
    setAnswersMap({});
    fetchTodayJournalCount(selectedStudentId, todayWita)
      .then((count) => {
        if (active) setTodayCount(count);
      })
      .catch((err) => {
        if (active) setSubmitError(err.message || 'Gagal memeriksa riwayat hari ini.');
      })
      .finally(() => {
        if (active) setLoadingExisting(false);
      });

    return () => {
      active = false;
    };
  }, [selectedStudentId, todayWita]);

  const handleClassChange = (cls) => {
    setSelectedClass(cls);
    setSelectedStudentId('');
    setHasStarted(false);
    setSuccessMsg('');
    setErrors({});
  };

  const handleStart = () => {
    if (!selectedClass || !selectedStudentId) {
      setErrors({ student: 'Silakan pilih kelas dan nama lengkapmu terlebih dahulu.' });
      return;
    }
    setErrors({});
    setSuccessMsg('');
    setHasStarted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAnswerChange = (questionId, updatedAnswer) => {
    setAnswersMap((prev) => ({
      ...prev,
      [questionId]: updatedAnswer,
    }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!selectedStudentId) {
      nextErrors.student = 'Silakan pilih kelas dan nama siswa terlebih dahulu.';
    }
    visibleQuestions.forEach((q) => {
      if (!q.is_required) return;
      const ans = answersMap[q.id];
      if (q.question_type === 'text') {
        if (!ans?.answer_text?.trim()) {
          nextErrors[q.id] = 'Pertanyaan ini wajib diisi.';
        }
      } else {
        if (!ans?.answer_values || ans.answer_values.length === 0) {
          nextErrors[q.id] = 'Pilih minimal satu jawaban.';
        }
      }
    });
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setSubmitError('');
    if (!validate()) return;

    setSaving(true);
    try {
      const answers = visibleQuestions.map((q) => {
        const a = answersMap[q.id] || {};
        return {
          question_id: q.id,
          answer_values: a.answer_values || [],
          answer_text: a.answer_text || '',
          notes: a.notes || '',
        };
      });

      await submitDailyJournal({
        student_id: selectedStudentId,
        journal_date: todayWita,
        answers,
      });
      setTodayCount((c) => c + 1);
      setAnswersMap({});
      setSuccessMsg('Satu hari, satu langkah menuju kebiasaan hebat. 🌱');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(err.message || 'Terjadi kesalahan saat menyimpan jurnal.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-slate-50 to-slate-100 pb-12">
      <header className="sticky top-0 z-30 border-b border-emerald-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-xl">
            🌟
          </div>
          <div>
            <p className="text-xs font-extrabold tracking-wider text-emerald-800">
              SMP NEGERI 7 BULUKUMBA
            </p>
            <p className="text-[11px] italic text-slate-500">
              Teman baik untuk kebiasaan hebatmu
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pt-4">
        {!isSupabaseConfigured && (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
            <strong>Mode Penyimpanan Lokal:</strong> Isi <code>.env</code> untuk terhubung ke Supabase.
          </div>
        )}

        <div className="mb-4 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-600 p-5 text-white shadow-md">
          <p className="text-xs font-semibold text-emerald-100">Catatan hari ini ✨</p>
          <h1 className="mt-1 text-lg font-extrabold leading-snug sm:text-xl">
            Jurnal Harian 7 Kebiasaan Anak Indonesia Hebat
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-white/15 px-3 py-1 font-medium">
              {formattedToday}
            </span>
            {activeStudent && (
              <span className="rounded-full bg-white px-3 py-1 font-bold text-emerald-800">
                {activeStudent.display_name || activeStudent.full_name} · Kelas{' '}
                {activeStudent.class_name}
              </span>
            )}
          </div>
          {todayCount > 0 && (
            <p className="mt-2.5 text-[11px] text-emerald-100">
              Hari ini kamu sudah mengisi {todayCount} kali. Kamu tetap bisa mengirim catatan lagi.
            </p>
          )}
        </div>

        {successMsg && (
          <div className="mb-4 flex items-center gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-900 shadow-sm">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
            <div>
              <p className="text-sm font-bold">Jurnal hari ini berhasil disimpan!</p>
              <p className="text-xs text-emerald-800">{successMsg}</p>
            </div>
          </div>
        )}

        {submitError && (
          <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
            {submitError}
          </div>
        )}

        {loadingInitial ? (
          <div className="flex items-center justify-center rounded-2xl bg-white p-10 text-slate-500 shadow-sm">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-emerald-600" />
            <span className="text-sm">Memuat data siswa & pertanyaan...</span>
          </div>
        ) : students.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <Users className="mx-auto mb-3 h-10 w-10 text-slate-300" />
            <h2 className="text-base font-bold text-slate-800">Belum Ada Daftar Siswa</h2>
            <p className="mt-1 text-xs text-slate-500">
              Wali kelas belum menambahkan nama siswa.
            </p>
          </div>
        ) : !hasStarted ? (
          <div className="space-y-4">
            <StudentSelector
              students={students}
              selectedClass={selectedClass}
              selectedStudentId={selectedStudentId}
              onSelectClass={handleClassChange}
              onSelectStudent={(id) => {
                setSelectedStudentId(id);
                setErrors({});
              }}
            />
            {errors.student && (
              <p className="px-1 text-xs font-semibold text-rose-600">{errors.student}</p>
            )}

            <button
              type="button"
              onClick={handleStart}
              disabled={!selectedStudentId}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-4 text-base font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>Mulai Isi Jurnal</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-white px-4 py-3 shadow-sm">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-500">Siswa Aktif</p>
                <p className="truncate text-sm font-bold text-slate-900">
                  {activeStudent?.full_name} · Kelas {activeStudent?.class_name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setHasStarted(false);
                  setErrors({});
                  setSuccessMsg('');
                }}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Ganti Siswa</span>
              </button>
            </div>

            {loadingExisting ? (
              <div className="flex items-center justify-center rounded-2xl bg-white p-8 text-slate-500 shadow-sm">
                <Loader2 className="mr-2 h-5 w-5 animate-spin text-emerald-600" />
                <span className="text-sm">Memuat form...</span>
              </div>
            ) : visibleQuestions.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                <ClipboardX className="mx-auto mb-3 h-10 w-10 text-slate-300" />
                <h2 className="text-base font-bold text-slate-800">
                  Belum Ada Pertanyaan Jurnal
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Wali kelas belum membuat daftar pertanyaan jurnal untuk kelas ini.
                </p>
              </div>
            ) : (
              <>
                {visibleQuestions.map((question, idx) => (
                  <DynamicQuestionCard
                    key={question.id}
                    index={idx}
                    question={question}
                    answer={answersMap[question.id]}
                    onChange={(ans) => handleAnswerChange(question.id, ans)}
                    error={errors[question.id]}
                  />
                ))}

                <div className="pt-2 text-center">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-4 text-base font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving && <Loader2 className="h-5 w-5 animate-spin" />}
                    <span>💾 Simpan Jurnal Hari Ini</span>
                  </button>
                  <p className="mt-2.5 text-xs italic text-slate-500">
                    Satu hari, satu langkah menuju kebiasaan hebat. 🌱
                  </p>
                </div>
              </>
            )}
          </form>
        )}
      </main>
    </div>
  );
}
