// Penyimpanan lokal cadangan (hanya dipakai jika .env Supabase belum diisi).
// Tidak ada data dummy siswa, pertanyaan, maupun jurnal — semuanya dimulai kosong.

const KEYS = {
  STUDENTS: 'jurnal_students_v3',
  QUESTIONS: 'jurnal_questions_v3',
  JOURNALS: 'jurnal_records_v3',
  SESSION: 'jurnal_session_v3',
};

function clearLegacyKeys() {
  localStorage.removeItem('jurnal7_demo_students');
  localStorage.removeItem('jurnal7_demo_journals');
  localStorage.removeItem('jurnal7_journals_v2');
}

export const DEMO_TEACHERS = [
  {
    id: 'teacher-7a',
    email: 'walikelas7a@smpn7bulukumba.sch.id',
    password: 'password123',
    full_name: 'Ibu Rahmawati, S.Pd.',
    role: 'wali_kelas',
    classes: ['7A'],
  },
  {
    id: 'admin-bk',
    email: 'admin@smpn7bulukumba.sch.id',
    password: 'password123',
    full_name: 'Admin / Guru BK SMPN 7 Bulukumba',
    role: 'admin',
    classes: ['7A', '7B', '8A', '8B', '9A'],
  },
];

export function getLocalStudents() {
  clearLegacyKeys();
  const raw = localStorage.getItem(KEYS.STUDENTS);
  return raw ? JSON.parse(raw) : [];
}

export function saveLocalStudents(list) {
  localStorage.setItem(KEYS.STUDENTS, JSON.stringify(list));
}

export function getLocalQuestions() {
  clearLegacyKeys();
  const raw = localStorage.getItem(KEYS.QUESTIONS);
  return raw ? JSON.parse(raw) : [];
}

export function saveLocalQuestions(list) {
  localStorage.setItem(KEYS.QUESTIONS, JSON.stringify(list));
}

export function getLocalJournals() {
  clearLegacyKeys();
  const raw = localStorage.getItem(KEYS.JOURNALS);
  return raw ? JSON.parse(raw) : [];
}

export function saveLocalJournals(list) {
  localStorage.setItem(KEYS.JOURNALS, JSON.stringify(list));
}

export function getLocalSession() {
  const raw = localStorage.getItem(KEYS.SESSION);
  return raw ? JSON.parse(raw) : null;
}

export function setLocalSession(session) {
  if (session) {
    localStorage.setItem(KEYS.SESSION, JSON.stringify(session));
  } else {
    localStorage.removeItem(KEYS.SESSION);
  }
}
