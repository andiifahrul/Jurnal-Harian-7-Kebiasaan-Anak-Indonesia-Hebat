import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  CheckCircle2,
  ClipboardList,
  FileQuestion,
  Loader2,
  LogOut,
  Users,
  XCircle,
} from 'lucide-react';
import { formatShortDate, getWitaDateString, shiftWitaDate } from '../lib/dateUtils';
import {
  deleteDailyJournal,
  fetchDashboardData,
  getCurrentTeacherSession,
  signOutTeacher,
} from '../lib/journalService';
import AdminFilterBar from '../components/admin/AdminFilterBar';
import HabitCharts from '../components/admin/HabitCharts';
import RawDataTable from '../components/admin/RawDataTable';
import ExportExcelButton from '../components/admin/ExportExcelButton';
import ManageStudentsPanel from '../components/admin/ManageStudentsPanel';
import ManageQuestionsPanel from '../components/admin/ManageQuestionsPanel';

export default function TeacherDashboardPage() {
  const navigate = useNavigate();
  const today = getWitaDateString();
  const chartRefs = useRef({});

  const [session, setSession] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [activeTab, setActiveTab] = useState('monitoring');

  const [selectedClass, setSelectedClass] = useState('ALL');
  const [startDate, setStartDate] = useState(shiftWitaDate(today, -6));
  const [endDate, setEndDate] = useState(today);
  const [searchQuery, setSearchQuery] = useState('');

  const [students, setStudents] = useState([]);
  const [journals, setJournals] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    getCurrentTeacherSession().then((s) => {
      if (!s) {
        navigate('/login', { replace: true });
        return;
      }
      setSession(s);
      if (s.classes.length === 1 && s.profile.role === 'wali_kelas') {
        setSelectedClass(s.classes[0]);
      } else {
        setSelectedClass('ALL');
      }
      setAuthChecked(true);
    });
  }, [navigate]);

  const isAdmin = session?.profile?.role === 'admin' || session?.profile?.role === 'bk';

  const loadData = useCallback(async () => {
    if (!session) return;
    const targetClasses =
      selectedClass === 'ALL' ? session.classes : [selectedClass];

    setLoadingData(true);
    try {
      const res = await fetchDashboardData({
        classes: targetClasses,
        isAdmin,
        startDate,
        endDate,
      });
      setStudents(res.students);
      setJournals(res.journals);
      setQuestions(res.questions);
    } finally {
      setLoadingData(false);
    }
  }, [session, selectedClass, isAdmin, startDate, endDate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const availableClasses = useMemo(() => {
    if (!session) return [];
    if (isAdmin) {
      return [...new Set([...session.classes, ...students.map((s) => s.class_name)])].sort();
    }
    return session.classes;
  }, [session, isAdmin, students]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) => s.full_name.toLowerCase().includes(q));
  }, [students, searchQuery]);

  const filteredJournals = useMemo(() => {
    const allowedIds = new Set(filteredStudents.map((s) => s.id));
    return journals.filter((j) => allowedIds.has(j.student_id));
  }, [journals, filteredStudents]);

  const visibleQuestions = useMemo(() => {
    if (selectedClass === 'ALL') return questions;
    return questions.filter((q) => !q.class_name || q.class_name === selectedClass);
  }, [questions, selectedClass]);

  const filledOnEndDateIds = useMemo(() => {
    return new Set(
      filteredJournals
        .filter((j) => j.journal_date === endDate)
        .map((j) => j.student_id)
    );
  }, [filteredJournals, endDate]);

  const filledStudents = filteredStudents.filter((s) =>
    filledOnEndDateIds.has(s.id)
  );
  const unfilledStudents = filteredStudents.filter(
    (s) => !filledOnEndDateIds.has(s.id)
  );

  const handleLogout = async () => {
    await signOutTeacher();
    navigate('/login', { replace: true });
  };

  const handleDeleteJournal = async (journalId) => {
    await deleteDailyJournal(journalId);
    await loadData();
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-emerald-600" />
        <span className="text-sm">Memuat sesi guru...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-24 md:pb-14">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:py-4">
          <div className="min-w-0">
            <p className="truncate text-[11px] font-extrabold tracking-wider text-emerald-700">
              DASHBOARD WALI KELAS — SMPN 7 BULUKUMBA
            </p>
            <h1 className="truncate text-sm font-bold text-slate-900 sm:text-lg">
              {session.profile.full_name}{' '}
              <span className="ml-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                {session.profile.role === 'wali_kelas'
                  ? `Kelas ${session.classes.join(', ')}`
                  : session.profile.role.toUpperCase()}
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="hidden rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 md:inline-block"
            >
              Form Siswa
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              <LogOut className="h-4 w-4" />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs (Desktop Only; Mobile pakai Bottom Bar) */}
        <div className="mx-auto hidden max-w-6xl gap-1 px-4 md:flex">
          <button
            type="button"
            onClick={() => setActiveTab('monitoring')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-bold transition sm:text-sm ${
              activeTab === 'monitoring'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            <span>Monitoring & Laporan</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('students')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-bold transition sm:text-sm ${
              activeTab === 'students'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Kelola Siswa ({students.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('questions')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-bold transition sm:text-sm ${
              activeTab === 'questions'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileQuestion className="h-4 w-4" />
            <span>Kelola Pertanyaan ({questions.length})</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 pt-5">
        {activeTab === 'students' && (
          <ManageStudentsPanel
            students={students}
            allowedClasses={availableClasses}
            isAdmin={isAdmin}
            onChanged={loadData}
          />
        )}

        {activeTab === 'questions' && (
          <ManageQuestionsPanel
            questions={questions}
            allowedClasses={availableClasses}
            isAdmin={isAdmin}
            onChanged={loadData}
          />
        )}

        {activeTab === 'monitoring' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                {isAdmin
                  ? 'Mode Admin/BK: Menampilkan semua kelas terdaftar.'
                  : `Menampilkan data kelas yang Anda ampu (${session.classes.join(', ')}).`}
              </p>
              <ExportExcelButton
                students={filteredStudents}
                journals={filteredJournals}
                questions={visibleQuestions}
                selectedClass={selectedClass}
                startDate={startDate}
                endDate={endDate}
                chartRefs={chartRefs}
              />
            </div>

            <AdminFilterBar
              availableClasses={availableClasses}
              selectedClass={selectedClass}
              onClassChange={setSelectedClass}
              startDate={startDate}
              endDate={endDate}
              onDateRangeChange={(s, e) => {
                setStartDate(s);
                setEndDate(e);
              }}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />

            {loadingData ? (
              <div className="flex items-center justify-center rounded-2xl bg-white p-12 text-slate-500 shadow-sm">
                <Loader2 className="mr-2 h-5 w-5 animate-spin text-emerald-600" />
                <span className="text-sm">Memuat data jurnal...</span>
              </div>
            ) : (
              <>
                <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                      <Users className="h-4 w-4 text-slate-400" />
                      <span>Total Siswa</span>
                    </div>
                    <p className="mt-1 text-2xl font-extrabold text-slate-900">
                      {filteredStudents.length}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-sm">
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Sudah Isi ({formatShortDate(endDate)})</span>
                    </div>
                    <p className="mt-1 text-2xl font-extrabold text-emerald-800">
                      {filledStudents.length}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 shadow-sm">
                    <div className="flex items-center gap-2 text-xs font-semibold text-rose-700">
                      <XCircle className="h-4 w-4" />
                      <span>Belum Isi ({formatShortDate(endDate)})</span>
                    </div>
                    <p className="mt-1 text-2xl font-extrabold text-rose-800">
                      {unfilledStudents.length}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                      <ClipboardList className="h-4 w-4 text-indigo-500" />
                      <span>Total Jurnal Masuk</span>
                    </div>
                    <p className="mt-1 text-2xl font-extrabold text-slate-900">
                      {filteredJournals.length}
                    </p>
                  </div>
                </section>

                <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
                    <h3 className="mb-2 text-sm font-bold text-emerald-800">
                      ✅ Sudah Mengisi ({formatShortDate(endDate)})
                    </h3>
                    {filledStudents.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        Belum ada siswa yang mengisi pada tanggal ini.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {filledStudents.map((s) => (
                          <span
                            key={s.id}
                            className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800"
                          >
                            {s.full_name} ({s.class_name})
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border border-rose-200 bg-white p-4 shadow-sm">
                    <h3 className="mb-2 text-sm font-bold text-rose-800">
                      ⏳ Belum Mengisi ({formatShortDate(endDate)})
                    </h3>
                    {unfilledStudents.length === 0 ? (
                      <p className="text-xs text-emerald-700">
                        {filteredStudents.length === 0
                          ? 'Belum ada data siswa.'
                          : 'Semua siswa sudah mengisi pada tanggal ini!'}
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {unfilledStudents.map((s) => (
                          <span
                            key={s.id}
                            className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-800"
                          >
                            {s.full_name} ({s.class_name})
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </section>

                <HabitCharts
                  students={filteredStudents}
                  journals={filteredJournals}
                  questions={visibleQuestions}
                  chartRefs={chartRefs}
                />

                <RawDataTable
                  journals={filteredJournals}
                  questions={visibleQuestions}
                  onDeleteJournal={handleDeleteJournal}
                />
              </>
            )}
          </>
        )}
      </main>

      {/* Bottom Navigation Bar khusus Mobile */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-4">
          <button
            type="button"
            onClick={() => setActiveTab('monitoring')}
            className={`flex flex-col items-center justify-center gap-1 py-2.5 ${
              activeTab === 'monitoring' ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            <BarChart3 className="h-5 w-5" />
            <span className="text-[11px] font-bold">Monitor</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('students')}
            className={`flex flex-col items-center justify-center gap-1 py-2.5 ${
              activeTab === 'students' ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            <Users className="h-5 w-5" />
            <span className="text-[11px] font-bold">Siswa ({students.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('questions')}
            className={`flex flex-col items-center justify-center gap-1 py-2.5 ${
              activeTab === 'questions' ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            <FileQuestion className="h-5 w-5" />
            <span className="text-[11px] font-bold">Soal ({questions.length})</span>
          </button>

          <Link
            to="/"
            className="flex flex-col items-center justify-center gap-1 py-2.5 text-slate-500 hover:text-emerald-700"
          >
            <ClipboardList className="h-5 w-5" />
            <span className="text-[11px] font-semibold">Form</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
