import { isSupabaseConfigured, supabase } from './supabaseClient';
import {
  DEMO_TEACHERS,
  getLocalJournals,
  getLocalQuestions,
  getLocalSession,
  getLocalStudents,
  saveLocalJournals,
  saveLocalQuestions,
  saveLocalStudents,
  setLocalSession,
} from './demoData';

// ============================================================================
// SISWA (Publik & Manajemen Guru/Admin)
// ============================================================================
export async function fetchActiveStudents() {
  if (!isSupabaseConfigured) {
    return getLocalStudents()
      .filter((s) => s.is_active)
      .sort((a, b) => a.class_name.localeCompare(b.class_name) || a.full_name.localeCompare(b.full_name));
  }

  const { data, error } = await supabase
    .from('students')
    .select('id, full_name, display_name, class_name, nis, is_active')
    .eq('is_active', true)
    .order('class_name', { ascending: true })
    .order('full_name', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function createStudent(payload) {
  const record = {
    full_name: payload.full_name.trim(),
    display_name: payload.display_name?.trim() || null,
    class_name: payload.class_name.trim().toUpperCase(),
    nis: payload.nis?.trim() || null,
    is_active: true,
  };

  if (!isSupabaseConfigured) {
    const list = getLocalStudents();
    const created = { id: `stu-${Date.now()}`, ...record, created_at: new Date().toISOString() };
    saveLocalStudents([...list, created]);
    return created;
  }

  const { data, error } = await supabase.from('students').insert(record).select().single();
  if (error) throw error;
  return data;
}

export async function updateStudent(id, payload) {
  const updates = {
    full_name: payload.full_name.trim(),
    display_name: payload.display_name?.trim() || null,
    class_name: payload.class_name.trim().toUpperCase(),
    nis: payload.nis?.trim() || null,
    is_active: payload.is_active ?? true,
  };

  if (!isSupabaseConfigured) {
    const list = getLocalStudents().map((s) => (s.id === id ? { ...s, ...updates } : s));
    saveLocalStudents(list);
    return list.find((s) => s.id === id);
  }

  const { data, error } = await supabase
    .from('students')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteStudent(id) {
  if (!isSupabaseConfigured) {
    saveLocalStudents(getLocalStudents().filter((s) => s.id !== id));
    return;
  }
  const { error } = await supabase.from('students').delete().eq('id', id);
  if (error) throw error;
}

// ============================================================================
// PERTANYAAN JURNAL DINAMIS (Publik & Manajemen Guru/Admin)
// ============================================================================
export async function fetchActiveQuestions(className = null) {
  if (!isSupabaseConfigured) {
    return getLocalQuestions()
      .filter((q) => q.is_active && (!className || !q.class_name || q.class_name === className))
      .sort((a, b) => a.sort_order - b.sort_order);
  }

  let query = supabase
    .from('journal_questions')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (className) {
    query = query.or(`class_name.is.null,class_name.eq.${className}`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function fetchAllQuestionsForTeacher(allowedClasses = []) {
  if (!isSupabaseConfigured) {
    return getLocalQuestions()
      .filter((q) => !q.class_name || allowedClasses.includes(q.class_name))
      .sort((a, b) => a.sort_order - b.sort_order);
  }

  const { data, error } = await supabase
    .from('journal_questions')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) throw error;
  return (data || []).filter(
    (q) => !q.class_name || allowedClasses.length === 0 || allowedClasses.includes(q.class_name)
  );
}

export async function createQuestion(payload) {
  const record = {
    title: payload.title.trim(),
    description: payload.description?.trim() || '',
    question_type: payload.question_type,
    options: payload.options || [],
    allow_notes: Boolean(payload.allow_notes),
    is_required: Boolean(payload.is_required),
    sort_order: Number(payload.sort_order) || 1,
    class_name: payload.class_name?.trim() ? payload.class_name.trim().toUpperCase() : null,
    is_active: true,
  };

  if (!isSupabaseConfigured) {
    const list = getLocalQuestions();
    const created = { id: `q-${Date.now()}`, ...record, created_at: new Date().toISOString() };
    saveLocalQuestions([...list, created]);
    return created;
  }

  const { data, error } = await supabase.from('journal_questions').insert(record).select().single();
  if (error) throw error;
  return data;
}

export async function updateQuestion(id, payload) {
  const updates = {
    title: payload.title.trim(),
    description: payload.description?.trim() || '',
    question_type: payload.question_type,
    options: payload.options || [],
    allow_notes: Boolean(payload.allow_notes),
    is_required: Boolean(payload.is_required),
    sort_order: Number(payload.sort_order) || 1,
    class_name: payload.class_name?.trim() ? payload.class_name.trim().toUpperCase() : null,
    is_active: payload.is_active ?? true,
  };

  if (!isSupabaseConfigured) {
    const list = getLocalQuestions().map((q) => (q.id === id ? { ...q, ...updates } : q));
    saveLocalQuestions(list);
    return list.find((q) => q.id === id);
  }

  const { data, error } = await supabase
    .from('journal_questions')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteQuestion(id) {
  if (!isSupabaseConfigured) {
    saveLocalQuestions(getLocalQuestions().filter((q) => q.id !== id));
    return;
  }
  const { error } = await supabase.from('journal_questions').delete().eq('id', id);
  if (error) throw error;
}

// ============================================================================
// JURNAL HARIAN & JAWABAN DINAMIS (Bisa diisi berulang)
// ============================================================================
export async function fetchTodayJournalCount(studentId, journalDate) {
  if (!studentId || !journalDate) return 0;

  if (!isSupabaseConfigured) {
    return getLocalJournals().filter(
      (j) => j.student_id === studentId && j.journal_date === journalDate
    ).length;
  }

  const { count, error } = await supabase
    .from('daily_journals')
    .select('id', { count: 'exact', head: true })
    .eq('student_id', studentId)
    .eq('journal_date', journalDate);

  if (error) throw error;
  return count || 0;
}

export async function submitDailyJournal({ student_id, journal_date, answers }) {
  if (!isSupabaseConfigured) {
    const list = getLocalJournals();
    const now = new Date().toISOString();
    const record = {
      id: `j-${Date.now()}`,
      student_id,
      journal_date,
      answers,
      created_at: now,
      updated_at: now,
    };
    saveLocalJournals([...list, record]);
    return record;
  }

  const { data: journalRow, error: insertError } = await supabase
    .from('daily_journals')
    .insert({ student_id, journal_date })
    .select()
    .single();

  if (insertError) throw insertError;
  const journalId = journalRow.id;

  if (answers.length > 0) {
    const { error: insError } = await supabase.from('journal_answers').insert(
      answers.map((a) => ({
        journal_id: journalId,
        question_id: a.question_id,
        answer_values: a.answer_values || [],
        answer_text: a.answer_text || '',
        notes: a.notes || '',
      }))
    );
    if (insError) throw insError;
  }

  return journalRow;
}

export async function deleteDailyJournal(journalId) {
  if (!isSupabaseConfigured) {
    saveLocalJournals(getLocalJournals().filter((j) => j.id !== journalId));
    return;
  }
  const { data, error } = await supabase
    .from('daily_journals')
    .delete()
    .eq('id', journalId)
    .select('id');
  if (error) throw error;
  if (!data || data.length === 0) {
    throw new Error(
      'Data tidak terhapus. Pastikan Anda sudah menjalankan query GRANT DELETE & POLICY DELETE untuk daily_journals di Supabase SQL Editor.'
    );
  }
}

// ============================================================================
// AUTENTIKASI & DASHBOARD GURU / ADMIN
// ============================================================================
export async function signInTeacher(email, password) {
  if (!isSupabaseConfigured) {
    const teacher = DEMO_TEACHERS.find(
      (t) => t.email.toLowerCase() === email.trim().toLowerCase() && t.password === password
    );
    if (!teacher) throw new Error('Email atau kata sandi tidak sesuai.');
    const session = {
      user: { id: teacher.id, email: teacher.email },
      profile: { id: teacher.id, full_name: teacher.full_name, role: teacher.role },
      classes: teacher.classes,
    };
    setLocalSession(session);
    return session;
  }

  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (authError) throw authError;

  return loadSupabaseTeacherContext(authData.user);
}

async function loadSupabaseTeacherContext(user) {
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, full_name, role')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError) throw profileError;
  if (!profile) {
    throw new Error(
      `Akun (${user.email}) belum terdaftar di tabel public.profiles. Tambahkan profil & role akun ini di Supabase SQL Editor.`
    );
  }

  let classes = [];
  if (profile.role === 'admin' || profile.role === 'bk') {
    const { data: allStudents } = await supabase
      .from('students')
      .select('class_name')
      .eq('is_active', true);
    classes = [...new Set((allStudents || []).map((s) => s.class_name))].sort();
  } else {
    const { data: tc, error: tcError } = await supabase
      .from('teacher_classes')
      .select('class_name')
      .eq('teacher_id', user.id)
      .order('class_name', { ascending: true });
    if (tcError) throw tcError;
    classes = (tc || []).map((r) => r.class_name);
  }

  return { user, profile, classes };
}

export async function getCurrentTeacherSession() {
  if (!isSupabaseConfigured) return getLocalSession();
  const { data } = await supabase.auth.getSession();
  if (!data?.session?.user) return null;
  return loadSupabaseTeacherContext(data.session.user);
}

export async function signOutTeacher() {
  if (!isSupabaseConfigured) {
    setLocalSession(null);
    return;
  }
  await supabase.auth.signOut();
}

export async function fetchDashboardData({ classes, isAdmin, startDate, endDate }) {
  if (!isSupabaseConfigured) {
    const allStudents = getLocalStudents();
    const students = (
      isAdmin && classes.length === 0
        ? allStudents
        : allStudents.filter((s) => classes.includes(s.class_name))
    ).sort((a, b) => a.class_name.localeCompare(b.class_name) || a.full_name.localeCompare(b.full_name));

    const studentMap = new Map(students.map((s) => [s.id, s]));
    const journals = getLocalJournals()
      .filter(
        (j) =>
          studentMap.has(j.student_id) &&
          j.journal_date >= startDate &&
          j.journal_date <= endDate
      )
      .map((j) => ({ ...j, student: studentMap.get(j.student_id) }))
      .sort((a, b) => b.journal_date.localeCompare(a.journal_date));

    const questions = await fetchAllQuestionsForTeacher(classes);
    return { students, journals, questions };
  }

  let studentQuery = supabase
    .from('students')
    .select('id, full_name, display_name, class_name, nis, is_active')
    .order('class_name', { ascending: true })
    .order('full_name', { ascending: true });

  if (!isAdmin && classes.length > 0) {
    studentQuery = studentQuery.in('class_name', classes);
  } else if (!isAdmin && classes.length === 0) {
    return { students: [], journals: [], questions: [] };
  }

  const { data: students, error: studentError } = await studentQuery;
  if (studentError) throw studentError;

  const questions = await fetchAllQuestionsForTeacher(classes);
  const studentIds = (students || []).map((s) => s.id);
  if (studentIds.length === 0) {
    return { students: students || [], journals: [], questions };
  }

  const { data: journals, error: journalError } = await supabase
    .from('daily_journals')
    .select(
      `
      id, student_id, journal_date, created_at, updated_at,
      journal_answers ( question_id, answer_values, answer_text, notes )
    `
    )
    .in('student_id', studentIds)
    .gte('journal_date', startDate)
    .lte('journal_date', endDate)
    .order('journal_date', { ascending: false });

  if (journalError) throw journalError;

  const studentMap = new Map((students || []).map((s) => [s.id, s]));
  const normalizedJournals = (journals || []).map((j) => ({
    ...j,
    answers: j.journal_answers || [],
    student: studentMap.get(j.student_id),
  }));

  return { students: students || [], journals: normalizedJournals, questions };
}
