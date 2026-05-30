
/*
  # Guruhlar jadvali va o'chirish huquqlarini qo'shish

  Yangi: groups jadvali, students/users uchun anon DELETE
*/

CREATE TABLE IF NOT EXISTS groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nomi text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE groups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anon can select groups"
  ON groups FOR SELECT TO anon USING (true);

CREATE POLICY "Anon can insert groups"
  ON groups FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Anon can update groups"
  ON groups FOR UPDATE TO anon USING (true) WITH CHECK (true);

CREATE POLICY "Anon can delete groups"
  ON groups FOR DELETE TO anon USING (true);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can delete students' AND tablename = 'students') THEN
    CREATE POLICY "Anon can delete students" ON students FOR DELETE TO anon USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anon can delete users' AND tablename = 'users') THEN
    CREATE POLICY "Anon can delete users" ON users FOR DELETE TO anon USING (true);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_groups_nomi ON groups(nomi);
