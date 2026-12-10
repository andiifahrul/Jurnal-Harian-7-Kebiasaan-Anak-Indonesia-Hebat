-- ============================================================================
-- Skema Database Dinamis: Jurnal Harian 7 Kebiasaan Anak Indonesia Hebat
-- Instansi: SMP Negeri 7 Bulukumba
-- Siswa & Pertanyaan Jurnal dikelola penuh oleh Wali Kelas / Admin di Dashboard.
-- ============================================================================

-- 1. Tabel Profil Guru / Wali Kelas / Admin / BK
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'wali_kelas' CHECK (role IN ('wali_kelas', 'admin', 'bk')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel Pemetaan Kelas yang Diampu Wali Kelas
CREATE TABLE IF NOT EXISTS public.teacher_classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  class_name TEXT NOT NULL,
  UNIQUE (teacher_id, class_name)
);

-- 3. Tabel Master Siswa (Dikelola oleh Wali Kelas / Admin)
CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  display_name TEXT,
  class_name TEXT NOT NULL,
  nis TEXT UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Tabel Pertanyaan Jurnal Dinamis (Dikelola oleh Wali Kelas / Admin)
CREATE TABLE IF NOT EXISTS public.journal_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  question_type TEXT NOT NULL CHECK (question_type IN ('single_choice', 'multi_choice', 'text')),
  options JSONB NOT NULL DEFAULT '[]'::jsonb,
  allow_notes BOOLEAN NOT NULL DEFAULT FALSE,
  is_required BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 1,
  class_name TEXT, -- NULL berarti berlaku untuk semua kelas
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Tabel Jurnal Harian (Bisa diisi berulang setiap hari)
CREATE TABLE IF NOT EXISTS public.daily_journals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  journal_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Tabel Jawaban Dinamis per Pertanyaan
CREATE TABLE IF NOT EXISTS public.journal_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  journal_id UUID NOT NULL REFERENCES public.daily_journals(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.journal_questions(id) ON DELETE CASCADE,
  answer_values JSONB NOT NULL DEFAULT '[]'::jsonb,
  answer_text TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  UNIQUE (journal_id, question_id)
);

-- ============================================================================
-- Indeks Performa
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_students_class_active ON public.students(class_name, is_active);
CREATE INDEX IF NOT EXISTS idx_questions_active_order ON public.journal_questions(is_active, sort_order);
CREATE INDEX IF NOT EXISTS idx_daily_journals_date ON public.daily_journals(journal_date);
CREATE INDEX IF NOT EXISTS idx_daily_journals_student_date ON public.daily_journals(student_id, journal_date);
CREATE INDEX IF NOT EXISTS idx_teacher_classes_teacher ON public.teacher_classes(teacher_id);

-- ============================================================================
-- Trigger updated_at Otomatis
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_daily_journals_updated_at ON public.daily_journals;
CREATE TRIGGER trg_daily_journals_updated_at
  BEFORE UPDATE ON public.daily_journals
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- Helper Functions
-- ============================================================================
CREATE OR REPLACE FUNCTION public.current_wita_date()
RETURNS DATE AS $$
  SELECT (NOW() AT TIME ZONE 'Asia/Makassar')::DATE;
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION public.is_admin_or_bk()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('admin', 'bk')
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.teacher_owns_class(target_class TEXT)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.teacher_classes
    WHERE teacher_id = auth.uid() AND class_name = target_class
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_journals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_answers ENABLE ROW LEVEL SECURITY;

-- PROFILES
DROP POLICY IF EXISTS "Users can view own profile or admin/bk all" ON public.profiles;
CREATE POLICY "Users can view own profile or admin/bk all"
  ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_admin_or_bk());

-- TEACHER_CLASSES
DROP POLICY IF EXISTS "Teachers view own classes or admin/bk all" ON public.teacher_classes;
CREATE POLICY "Teachers view own classes or admin/bk all"
  ON public.teacher_classes FOR SELECT TO authenticated
  USING (teacher_id = auth.uid() OR public.is_admin_or_bk());

DROP POLICY IF EXISTS "Admin/BK manage teacher_classes" ON public.teacher_classes;
CREATE POLICY "Admin/BK manage teacher_classes"
  ON public.teacher_classes FOR ALL TO authenticated
  USING (public.is_admin_or_bk())
  WITH CHECK (public.is_admin_or_bk());

-- STUDENTS (Wali kelas kelola siswa di kelasnya, Admin/BK kelola semua)
DROP POLICY IF EXISTS "Anon can read active students for journal form" ON public.students;
CREATE POLICY "Anon can read active students for journal form"
  ON public.students FOR SELECT TO anon
  USING (is_active = TRUE);

DROP POLICY IF EXISTS "Teachers manage students in own classes or admin/bk all" ON public.students;
CREATE POLICY "Teachers manage students in own classes or admin/bk all"
  ON public.students FOR ALL TO authenticated
  USING (public.is_admin_or_bk() OR public.teacher_owns_class(class_name))
  WITH CHECK (public.is_admin_or_bk() OR public.teacher_owns_class(class_name));

-- JOURNAL_QUESTIONS (Wali kelas & Admin/BK kelola pertanyaan)
DROP POLICY IF EXISTS "Anon can read active questions" ON public.journal_questions;
CREATE POLICY "Anon can read active questions"
  ON public.journal_questions FOR SELECT TO anon
  USING (is_active = TRUE);

DROP POLICY IF EXISTS "Teachers manage questions" ON public.journal_questions;
CREATE POLICY "Teachers manage questions"
  ON public.journal_questions FOR ALL TO authenticated
  USING (
    public.is_admin_or_bk()
    OR class_name IS NULL
    OR public.teacher_owns_class(class_name)
  )
  WITH CHECK (
    public.is_admin_or_bk()
    OR class_name IS NULL
    OR public.teacher_owns_class(class_name)
  );

-- DAILY_JOURNALS
DROP POLICY IF EXISTS "Anon can read today WITA journals" ON public.daily_journals;
CREATE POLICY "Anon can read today WITA journals"
  ON public.daily_journals FOR SELECT TO anon
  USING (journal_date = public.current_wita_date());

DROP POLICY IF EXISTS "Anon can insert today WITA journals" ON public.daily_journals;
CREATE POLICY "Anon can insert today WITA journals"
  ON public.daily_journals FOR INSERT TO anon
  WITH CHECK (journal_date = public.current_wita_date());

DROP POLICY IF EXISTS "Anon can update today WITA journals" ON public.daily_journals;
CREATE POLICY "Anon can update today WITA journals"
  ON public.daily_journals FOR UPDATE TO anon
  USING (journal_date = public.current_wita_date())
  WITH CHECK (journal_date = public.current_wita_date());

DROP POLICY IF EXISTS "Teachers view journals in own classes or admin/bk all" ON public.daily_journals;
CREATE POLICY "Teachers view journals in own classes or admin/bk all"
  ON public.daily_journals FOR SELECT TO authenticated
  USING (
    public.is_admin_or_bk()
    OR EXISTS (
      SELECT 1 FROM public.students s
      WHERE s.id = daily_journals.student_id
        AND public.teacher_owns_class(s.class_name)
    )
  );

DROP POLICY IF EXISTS "Teachers delete journals in own classes or admin/bk all" ON public.daily_journals;
CREATE POLICY "Teachers delete journals in own classes or admin/bk all"
  ON public.daily_journals FOR DELETE TO authenticated
  USING (
    public.is_admin_or_bk()
    OR EXISTS (
      SELECT 1 FROM public.students s
      WHERE s.id = daily_journals.student_id
        AND public.teacher_owns_class(s.class_name)
    )
  );

-- JOURNAL_ANSWERS
DROP POLICY IF EXISTS "Anon manage today journal answers" ON public.journal_answers;
CREATE POLICY "Anon manage today journal answers"
  ON public.journal_answers FOR ALL TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.daily_journals dj
      WHERE dj.id = journal_answers.journal_id
        AND dj.journal_date = public.current_wita_date()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.daily_journals dj
      WHERE dj.id = journal_answers.journal_id
        AND dj.journal_date = public.current_wita_date()
    )
  );

DROP POLICY IF EXISTS "Teachers view journal answers in own classes or admin/bk all" ON public.journal_answers;
CREATE POLICY "Teachers view journal answers in own classes or admin/bk all"
  ON public.journal_answers FOR SELECT TO authenticated
  USING (
    public.is_admin_or_bk()
    OR EXISTS (
      SELECT 1 FROM public.daily_journals dj
      JOIN public.students s ON s.id = dj.student_id
      WHERE dj.id = journal_answers.journal_id
        AND public.teacher_owns_class(s.class_name)
    )
  );

-- ============================================================================
-- Grant Hak Akses Tabel & Fungsi ke Role Supabase
-- ============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON public.students, public.journal_questions TO anon;
GRANT SELECT, INSERT, UPDATE ON public.daily_journals TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.journal_answers TO anon;

GRANT SELECT ON
  public.profiles,
  public.teacher_classes,
  public.students,
  public.journal_questions,
  public.daily_journals,
  public.journal_answers
TO authenticated;

GRANT INSERT, UPDATE, DELETE ON
  public.teacher_classes,
  public.students,
  public.journal_questions
TO authenticated;

GRANT DELETE ON public.daily_journals TO authenticated;

GRANT EXECUTE ON FUNCTION
  public.current_wita_date(),
  public.is_admin_or_bk(),
  public.teacher_owns_class(TEXT)
TO anon, authenticated;
