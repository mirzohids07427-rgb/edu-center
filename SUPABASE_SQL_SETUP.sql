/*
  ========================================
  REPETITORLIK PLATFORMASI - SUPABASE SETUP
  ========================================

  Bu SQL kodini Supabase SQL Editor'ga nusxalang va bajarishni bosing.
  Barcha jadvallar, siyosatlar, funktsiyalar va test ma'lumotlari
  avtomatik yaratiladi.

  ========================================
*/

-- ============================================================
-- 1. USERS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ism_familiya text NOT NULL,
  login text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'teacher', 'student', 'parent')),
  must_change_password boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can select users for login' AND tablename = 'users') THEN
    CREATE POLICY "Anon can select users for login" ON users FOR SELECT TO anon USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can insert users' AND tablename = 'users') THEN
    CREATE POLICY "Anon can insert users" ON users FOR INSERT TO anon WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can update users' AND tablename = 'users') THEN
    CREATE POLICY "Anon can update users" ON users FOR UPDATE TO anon USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can delete users' AND tablename = 'users') THEN
    CREATE POLICY "Anon can delete users" ON users FOR DELETE TO anon USING (true);
  END IF;
END $$;

-- ============================================================
-- 2. STUDENTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  parent_id uuid REFERENCES users(id) ON DELETE SET NULL,
  guruh_nomi text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now(),
  CONSTRAINT students_user_id_guruh_nomi_unique UNIQUE (user_id, guruh_nomi)
);

ALTER TABLE students ENABLE ROW LEVEL SECURITY;

-- RLS Policies for students
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can select students' AND tablename = 'students') THEN
    CREATE POLICY "Anon can select students" ON students FOR SELECT TO anon USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can insert students' AND tablename = 'students') THEN
    CREATE POLICY "Anon can insert students" ON students FOR INSERT TO anon WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can update students' AND tablename = 'students') THEN
    CREATE POLICY "Anon can update students" ON students FOR UPDATE TO anon USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can delete students' AND tablename = 'students') THEN
    CREATE POLICY "Anon can delete students" ON students FOR DELETE TO anon USING (true);
  END IF;
END $$;

-- ============================================================
-- 3. ATTENDANCE AND PAYMENTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS attendance_and_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  sana date NOT NULL DEFAULT CURRENT_DATE,
  keldi_ketdi boolean NOT NULL DEFAULT false,
  tolov_status boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  UNIQUE(student_id, sana)
);

ALTER TABLE attendance_and_payments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for attendance
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can select attendance' AND tablename = 'attendance_and_payments') THEN
    CREATE POLICY "Anon can select attendance" ON attendance_and_payments FOR SELECT TO anon USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can insert attendance' AND tablename = 'attendance_and_payments') THEN
    CREATE POLICY "Anon can insert attendance" ON attendance_and_payments FOR INSERT TO anon WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can update attendance' AND tablename = 'attendance_and_payments') THEN
    CREATE POLICY "Anon can update attendance" ON attendance_and_payments FOR UPDATE TO anon USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can delete attendance' AND tablename = 'attendance_and_payments') THEN
    CREATE POLICY "Anon can delete attendance" ON attendance_and_payments FOR DELETE TO anon USING (true);
  END IF;
END $$;

-- ============================================================
-- 4. EXAM RESULTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS exam_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  imtihon_nomi text NOT NULL,
  sana date NOT NULL DEFAULT CURRENT_DATE,
  ball integer NOT NULL DEFAULT 0,
  max_ball integer NOT NULL DEFAULT 100,
  foiz numeric(5,2) GENERATED ALWAYS AS (CASE WHEN max_ball > 0 THEN (ball::numeric / max_ball) * 100 ELSE 0 END) STORED,
  reyting_orindiq integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE exam_results ENABLE ROW LEVEL SECURITY;

-- RLS Policies for exam_results
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can select exam results' AND tablename = 'exam_results') THEN
    CREATE POLICY "Anon can select exam results" ON exam_results FOR SELECT TO anon USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can insert exam results 2' AND tablename = 'exam_results') THEN
    CREATE POLICY "Anon can insert exam results 2" ON exam_results FOR INSERT TO anon WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can update exam results 2' AND tablename = 'exam_results') THEN
    CREATE POLICY "Anon can update exam results 2" ON exam_results FOR UPDATE TO anon USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can delete exam results 2' AND tablename = 'exam_results') THEN
    CREATE POLICY "Anon can delete exam results 2" ON exam_results FOR DELETE TO anon USING (true);
  END IF;
END $$;

-- ============================================================
-- 5. LESSONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fan_nomi text NOT NULL,
  oqituvchi_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  guruh_nomi text NOT NULL DEFAULT '',
  kunlar text NOT NULL DEFAULT '',
  vaqt text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now(),
  CONSTRAINT lessons_oqituvchi_id_guruh_nomi_unique UNIQUE (oqituvchi_id, guruh_nomi)
);

ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;

-- RLS Policies for lessons
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can select lessons' AND tablename = 'lessons') THEN
    CREATE POLICY "Anon can select lessons" ON lessons FOR SELECT TO anon USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can insert lessons' AND tablename = 'lessons') THEN
    CREATE POLICY "Anon can insert lessons" ON lessons FOR INSERT TO anon WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can update lessons' AND tablename = 'lessons') THEN
    CREATE POLICY "Anon can update lessons" ON lessons FOR UPDATE TO anon USING (true) WITH CHECK (true);
  END IF;
END $$;

-- ============================================================
-- 6. LESSON RECORDS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS lesson_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  sana date NOT NULL DEFAULT CURRENT_DATE,
  qayd text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE lesson_records ENABLE ROW LEVEL SECURITY;

-- RLS Policies for lesson_records
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can select lesson records' AND tablename = 'lesson_records') THEN
    CREATE POLICY "Anon can select lesson records" ON lesson_records FOR SELECT TO anon USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can insert lesson records' AND tablename = 'lesson_records') THEN
    CREATE POLICY "Anon can insert lesson records" ON lesson_records FOR INSERT TO anon WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can update lesson records' AND tablename = 'lesson_records') THEN
    CREATE POLICY "Anon can update lesson records" ON lesson_records FOR UPDATE TO anon USING (true) WITH CHECK (true);
  END IF;
END $$;

-- ============================================================
-- 7. LESSON TASKS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS lesson_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  sarlavha text NOT NULL,
  tavsif text NOT NULL DEFAULT '',
  muddat date,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE lesson_tasks ENABLE ROW LEVEL SECURITY;

-- RLS Policies for lesson_tasks
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can select lesson tasks' AND tablename = 'lesson_tasks') THEN
    CREATE POLICY "Anon can select lesson tasks" ON lesson_tasks FOR SELECT TO anon USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can insert lesson tasks' AND tablename = 'lesson_tasks') THEN
    CREATE POLICY "Anon can insert lesson tasks" ON lesson_tasks FOR INSERT TO anon WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can update lesson tasks' AND tablename = 'lesson_tasks') THEN
    CREATE POLICY "Anon can update lesson tasks" ON lesson_tasks FOR UPDATE TO anon USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can delete lesson tasks' AND tablename = 'lesson_tasks') THEN
    CREATE POLICY "Anon can delete lesson tasks" ON lesson_tasks FOR DELETE TO anon USING (true);
  END IF;
END $$;

-- ============================================================
-- 8. SETTINGS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kalit text UNIQUE NOT NULL,
  qiymat text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for settings
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can select settings' AND tablename = 'settings') THEN
    CREATE POLICY "Anon can select settings" ON settings FOR SELECT TO anon USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can insert settings' AND tablename = 'settings') THEN
    CREATE POLICY "Anon can insert settings" ON settings FOR INSERT TO anon WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can update settings' AND tablename = 'settings') THEN
    CREATE POLICY "Anon can update settings" ON settings FOR UPDATE TO anon USING (true) WITH CHECK (true);
  END IF;
END $$;

-- ============================================================
-- 9. GROUPS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nomi text UNIQUE NOT NULL,
  faol boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE groups ENABLE ROW LEVEL SECURITY;

-- RLS Policies for groups
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can select groups' AND tablename = 'groups') THEN
    CREATE POLICY "Anon can select groups" ON groups FOR SELECT TO anon USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can insert groups' AND tablename = 'groups') THEN
    CREATE POLICY "Anon can insert groups" ON groups FOR INSERT TO anon WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can update groups' AND tablename = 'groups') THEN
    CREATE POLICY "Anon can update groups" ON groups FOR UPDATE TO anon USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can delete groups' AND tablename = 'groups') THEN
    CREATE POLICY "Anon can delete groups" ON groups FOR DELETE TO anon USING (true);
  END IF;
END $$;

-- ============================================================
-- 10. INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_students_user_id ON students(user_id);
CREATE INDEX IF NOT EXISTS idx_students_parent_id ON students(parent_id);
CREATE INDEX IF NOT EXISTS idx_attendance_student_id ON attendance_and_payments(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_sana ON attendance_and_payments(sana);
CREATE INDEX IF NOT EXISTS idx_exam_results_student_id ON exam_results(student_id);
CREATE INDEX IF NOT EXISTS idx_exam_results_imtihon_nomi ON exam_results(imtihon_nomi);
CREATE INDEX IF NOT EXISTS idx_lesson_tasks_lesson_id ON lesson_tasks(lesson_id);
CREATE INDEX IF NOT EXISTS idx_settings_kalit ON settings(kalit);
CREATE INDEX IF NOT EXISTS idx_groups_nomi ON groups(nomi);
CREATE INDEX IF NOT EXISTS idx_lessons_oqituvchi_id ON lessons(oqituvchi_id);
CREATE INDEX IF NOT EXISTS idx_lesson_records_lesson_id ON lesson_records(lesson_id);
CREATE INDEX IF NOT EXISTS idx_lesson_records_student_id ON lesson_records(student_id);

-- ============================================================
-- 11. CASCADE DELETE FUNCTIONS
-- ============================================================

-- Delete user with cascade
CREATE OR REPLACE FUNCTION delete_user_cascade(p_user_id uuid)
RETURNS void AS $$
BEGIN
  -- Delete attendance and payments for this student
  DELETE FROM attendance_and_payments
  WHERE student_id IN (SELECT id FROM students WHERE user_id = p_user_id);

  -- Delete exam results for this student
  DELETE FROM exam_results
  WHERE student_id IN (SELECT id FROM students WHERE user_id = p_user_id);

  -- Delete lesson records for this student
  DELETE FROM lesson_records
  WHERE student_id IN (SELECT id FROM students WHERE user_id = p_user_id);

  -- Delete student records
  DELETE FROM students WHERE user_id = p_user_id;

  -- Delete lesson records where this user is the teacher
  DELETE FROM lesson_records
  WHERE lesson_id IN (SELECT id FROM lessons WHERE oqituvchi_id = p_user_id);

  -- Delete lesson tasks for lessons taught by this user
  DELETE FROM lesson_tasks
  WHERE lesson_id IN (SELECT id FROM lessons WHERE oqituvchi_id = p_user_id);

  -- Delete lessons taught by this user
  DELETE FROM lessons WHERE oqituvchi_id = p_user_id;

  -- Finally delete the user
  DELETE FROM users WHERE id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Delete group with cascade
CREATE OR REPLACE FUNCTION delete_group_cascade(p_group_nomi text)
RETURNS void AS $$
DECLARE
  v_student_ids uuid[];
  v_lesson_ids uuid[];
BEGIN
  -- Get all student IDs in this group
  SELECT ARRAY(SELECT id FROM students WHERE guruh_nomi = p_group_nomi) INTO v_student_ids;

  -- Get all lesson IDs for this group
  SELECT ARRAY(SELECT id FROM lessons WHERE guruh_nomi = p_group_nomi) INTO v_lesson_ids;

  -- Delete attendance for students in this group
  IF v_student_ids IS NOT NULL AND array_length(v_student_ids, 1) > 0 THEN
    DELETE FROM attendance_and_payments WHERE student_id = ANY(v_student_ids);
    DELETE FROM exam_results WHERE student_id = ANY(v_student_ids);
    DELETE FROM lesson_records WHERE student_id = ANY(v_student_ids);
  END IF;

  -- Delete tasks for lessons in this group
  IF v_lesson_ids IS NOT NULL AND array_length(v_lesson_ids, 1) > 0 THEN
    DELETE FROM lesson_tasks WHERE lesson_id = ANY(v_lesson_ids);
    DELETE FROM lesson_records WHERE lesson_id = ANY(v_lesson_ids);
  END IF;

  -- Delete lessons
  DELETE FROM lessons WHERE guruh_nomi = p_group_nomi;

  -- Delete students
  DELETE FROM students WHERE guruh_nomi = p_group_nomi;

  -- Delete the group itself
  DELETE FROM groups WHERE nomi = p_group_nomi;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- 12. SEED DATA (TEST USERS)
-- ============================================================

-- Clear existing data (optional, comment out if you want to keep data)
-- DELETE FROM users;
-- DELETE FROM groups;
-- DELETE FROM settings;

-- Insert default settings
INSERT INTO settings (kalit, qiymat) VALUES
  ('telegram_link', 'https://t.me/admin_username'),
  ('phone_number', '+998901234567'),
  ('platform_name', 'Repetitorlik Platformasi')
ON CONFLICT (kalit) DO NOTHING;

-- Insert test users
INSERT INTO users (ism_familiya, login, password_hash, role, must_change_password) VALUES
  ('Administrator', 'admin', 'admin', 'admin', false),
  ('Shodiyeva Mubina', 'mubina', 'mubina', 'teacher', false),
  ('Abdullayev Sardor', 'Sardorr120', 'Sardorr120', 'parent', false),
  ('Abdullyev Xushnud', 'Abdullayev_X', 'Abdullayev_X', 'student', false),
  ('ffgbhn', '1234', '1234', 'student', false)
ON CONFLICT (login) DO NOTHING;

-- Insert test groups
INSERT INTO groups (nomi, faol) VALUES
  ('10-A', true),
  ('11-B', true)
ON CONFLICT (nomi) DO NOTHING;

-- ============================================================
-- TUGADI!
-- ============================================================
-- Barcha jadvalllar, siyosatlar, funktsiyalar va test ma'lumotlari yaratildi.
-- Frontend'dan siz endi Supabase bazasiga to'liq ulanishingiz mumkin.
