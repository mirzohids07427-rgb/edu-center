
/*
  # RLS siyosatini custom auth tizimi uchun moslashtirish

  Muammo: Tizim Supabase Auth emas, balki custom login tizimidan foydalanadi.
  Shu sababli `auth.uid()` null qaytaradi va `authenticated` roli bilan
  barcha so'rovlar bloklanadi.

  Yechim: `anon` roli uchun siyosatlar qo'shish. Bu prototip uchun
  maqbul yechim. Keyinchalik edge function orqali xavfsizroq qilish mumkin.

  ## O'zgarishlar
  - `users` jadvalida anon SELECT (login uchun)
  - `users` jadvalida anon INSERT/UPDATE (admin user yaratish, parol o'zgartirish)
  - `students` jadvalida anon barcha operatsiyalar
  - `attendance_and_payments` jadvalida anon barcha operatsiyalar
  - `exam_results` jadvalida anon barcha operatsiyalar
*/

-- ============================================================
-- USERS TABLE - anon policies
-- ============================================================
CREATE POLICY "Anon can select users for login"
  ON users FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anon can insert users"
  ON users FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anon can update users"
  ON users FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- ============================================================
-- STUDENTS TABLE - anon policies
-- ============================================================
CREATE POLICY "Anon can select students"
  ON students FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anon can insert students"
  ON students FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anon can update students"
  ON students FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- ============================================================
-- ATTENDANCE_AND_PAYMENTS TABLE - anon policies
-- ============================================================
CREATE POLICY "Anon can select attendance"
  ON attendance_and_payments FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anon can insert attendance"
  ON attendance_and_payments FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anon can update attendance"
  ON attendance_and_payments FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anon can delete attendance"
  ON attendance_and_payments FOR DELETE
  TO anon
  USING (true);

-- ============================================================
-- EXAM_RESULTS TABLE - anon policies
-- ============================================================
CREATE POLICY "Anon can select exam results"
  ON exam_results FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anon can insert exam results"
  ON exam_results FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anon can update exam results"
  ON exam_results FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anon can delete exam results"
  ON exam_results FOR DELETE
  TO anon
  USING (true);
