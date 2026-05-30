
/*
  # Vazifalar va sozlamalar jadvallarini qo'shish

  ## Yangi jadvallar

  1. `lesson_tasks` - Guruh vazifalari (O'qituvchi yozadi, guruh uchun 1 ta)
     - id (uuid, primary key)
     - lesson_id (uuid, foreign key -> lessons.id)
     - sarlavha (text) - Vazifa sarlavhasi
     - tavsif (text) - Vazifa tavsifi
     - muddat (date) - Topshirish muddati
     - created_at (timestamp)

  2. `settings` - Tizim sozlamalari (Admin kiritadi)
     - id (uuid, primary key)
     - kalit (text, unique) - Sozlama kaliti (telegram_link, phone_number)
     - qiymat (text) - Sozlama qiymati
     - created_at (timestamp)

  ## Xavfsizlik
  - RLS yoqilgan, anon uchun siyosatlar
*/

-- ============================================================
-- LESSON TASKS TABLE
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

CREATE POLICY "Anon can select lesson tasks"
  ON lesson_tasks FOR SELECT TO anon USING (true);

CREATE POLICY "Anon can insert lesson tasks"
  ON lesson_tasks FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Anon can update lesson tasks"
  ON lesson_tasks FOR UPDATE TO anon USING (true) WITH CHECK (true);

CREATE POLICY "Anon can delete lesson tasks"
  ON lesson_tasks FOR DELETE TO anon USING (true);

-- ============================================================
-- SETTINGS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kalit text UNIQUE NOT NULL,
  qiymat text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anon can select settings"
  ON settings FOR SELECT TO anon USING (true);

CREATE POLICY "Anon can insert settings"
  ON settings FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Anon can update settings"
  ON settings FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_lesson_tasks_lesson_id ON lesson_tasks(lesson_id);
CREATE INDEX IF NOT EXISTS idx_settings_kalit ON settings(kalit);

-- ============================================================
-- SEED DATA
-- ============================================================
INSERT INTO settings (kalit, qiymat) VALUES
  ('telegram_link', 'https://t.me/admin_username'),
  ('phone_number', '+998901234567')
ON CONFLICT (kalit) DO NOTHING;
