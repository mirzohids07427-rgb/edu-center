
/*
  # Repetitorlik Platformasi - Asosiy Ma'lumotlar Bazasi Sxemasi

  ## Yangi Jadvallar

  1. `users` - Barcha foydalanuvchilar (Admin, O'qituvchi, O'quvchi, Ota-ona)
     - id (uuid, primary key)
     - ism_familiya (text)
     - login (text, unique)
     - password_hash (text)
     - role (text): 'admin', 'teacher', 'student', 'parent'
     - must_change_password (boolean, default true)
     - created_at (timestamp)

  2. `students` - O'quvchilar profili
     - id (uuid, primary key)
     - user_id (uuid, foreign key -> users.id)
     - parent_id (uuid, foreign key -> users.id, ota-onasi)
     - guruh_nomi (text)
     - created_at (timestamp)

  3. `attendance_and_payments` - Davomat va to'lov
     - id (uuid, primary key)
     - student_id (uuid, foreign key -> students.id)
     - sana (date)
     - keldi_ketdi (boolean, default false)
     - tolov_status (boolean, default false)
     - created_at (timestamp)

  4. `exam_results` - Imtihon natijalari
     - id (uuid, primary key)
     - student_id (uuid, foreign key -> students.id)
     - imtihon_nomi (text)
     - sana (date)
     - ball (integer)
     - max_ball (integer)
     - foiz (numeric)
     - reyting_orindiq (integer)
     - created_at (timestamp)

  ## Xavfsizlik
  - Barcha jadvallarda RLS yoqilgan
  - Rollarga asosida kirish siyosatlari
*/

-- ============================================================
-- USERS TABLE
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

CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Admin can view all users"
  ON users FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );

CREATE POLICY "Admin can insert users"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );

CREATE POLICY "Admin can update users"
  ON users FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );

CREATE POLICY "Users can update own password"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ============================================================
-- STUDENTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  parent_id uuid REFERENCES users(id) ON DELETE SET NULL,
  guruh_nomi text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE students ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Teachers and admin can view all students"
  ON students FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role IN ('admin', 'teacher')
    )
  );

CREATE POLICY "Students can view own record"
  ON students FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Parents can view their child"
  ON students FOR SELECT
  TO authenticated
  USING (parent_id = auth.uid());

CREATE POLICY "Admin can insert students"
  ON students FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );

CREATE POLICY "Admin can update students"
  ON students FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );

-- ============================================================
-- ATTENDANCE AND PAYMENTS TABLE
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

CREATE POLICY "Teachers and admin can view attendance"
  ON attendance_and_payments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role IN ('admin', 'teacher')
    )
  );

CREATE POLICY "Students can view own attendance"
  ON attendance_and_payments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM students s WHERE s.id = student_id AND s.user_id = auth.uid()
    )
  );

CREATE POLICY "Parents can view child attendance"
  ON attendance_and_payments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM students s WHERE s.id = student_id AND s.parent_id = auth.uid()
    )
  );

CREATE POLICY "Teachers can insert attendance"
  ON attendance_and_payments FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role IN ('admin', 'teacher')
    )
  );

CREATE POLICY "Teachers can update attendance"
  ON attendance_and_payments FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role IN ('admin', 'teacher')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role IN ('admin', 'teacher')
    )
  );

-- ============================================================
-- EXAM RESULTS TABLE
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

CREATE POLICY "Teachers and admin can view all exam results"
  ON exam_results FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role IN ('admin', 'teacher')
    )
  );

CREATE POLICY "Students can view own exam results"
  ON exam_results FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM students s WHERE s.id = student_id AND s.user_id = auth.uid()
    )
  );

CREATE POLICY "Parents can view child exam results"
  ON exam_results FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM students s WHERE s.id = student_id AND s.parent_id = auth.uid()
    )
  );

CREATE POLICY "Teachers can insert exam results"
  ON exam_results FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role IN ('admin', 'teacher')
    )
  );

CREATE POLICY "Teachers can update exam results"
  ON exam_results FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role IN ('admin', 'teacher')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role IN ('admin', 'teacher')
    )
  );

CREATE POLICY "Teachers can delete exam results"
  ON exam_results FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role IN ('admin', 'teacher')
    )
  );

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_students_user_id ON students(user_id);
CREATE INDEX IF NOT EXISTS idx_students_parent_id ON students(parent_id);
CREATE INDEX IF NOT EXISTS idx_attendance_student_id ON attendance_and_payments(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_sana ON attendance_and_payments(sana);
CREATE INDEX IF NOT EXISTS idx_exam_results_student_id ON exam_results(student_id);
CREATE INDEX IF NOT EXISTS idx_exam_results_imtihon_nomi ON exam_results(imtihon_nomi);
