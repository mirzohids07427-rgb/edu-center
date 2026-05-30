
/*
  # Guruh faollik maydoni va kaskad o'chirish

  ## O'zgarishlar
  1. groups jadvaliga 'faol' maydoni qo'shildi (default true)
     - faol=false bo'lsa, guruh tanlash dropdownlarida ko'rinmaydi
  2. students jadvalida guruh_nomi -> groups(nomi) ga mos kelishini ta'minlash
     - Guruh o'chirilsa, shu guruhdagi barcha o'quvchilar, darslar, 
       davomat, imtihon natijalari, dars qaydlari, vazifalar ham o'chiriladi

  ## Eslatma
  - Guruh to'xtatilganda (faol=false) tanlash menyusida ko'rinmaydi
  - Guruh o'chirilganda barcha bog'liq ma'lumotlar kaskad o'chiriladi
*/

-- Add active field to groups
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'groups' AND column_name = 'faol'
  ) THEN
    ALTER TABLE groups ADD COLUMN faol boolean NOT NULL DEFAULT true;
  END IF;
END $$;

-- Create function to cascade delete group and all related data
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

-- Add exam_results anon INSERT policy (for teacher test creation)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Anon can insert exam results' AND tablename = 'exam_results'
  ) THEN
    CREATE POLICY "Anon can insert exam results"
      ON exam_results FOR INSERT TO anon WITH CHECK (true);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Anon can update exam results' AND tablename = 'exam_results'
  ) THEN
    CREATE POLICY "Anon can update exam results"
      ON exam_results FOR UPDATE TO anon USING (true) WITH CHECK (true);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Anon can delete exam results' AND tablename = 'exam_results'
  ) THEN
    CREATE POLICY "Anon can delete exam results"
      ON exam_results FOR DELETE TO anon USING (true);
  END IF;
END $$;
