/*
  # Clean Up Duplicates and Add Constraints

  1. Remove Duplicate Students
     - Keeping the first record, removing duplicates where (user_id, guruh_nomi) are same

  2. Add Unique Constraints
     - Students: (user_id, guruh_nomi)
     - Lessons: (oqituvchi_id, guruh_nomi)

  3. Create Cascade Delete Function
*/

-- Remove duplicate students (keep oldest, delete newer ones)
DELETE FROM students
WHERE id IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY user_id, guruh_nomi ORDER BY created_at) as rn
    FROM students
  ) t
  WHERE rn > 1
);

-- Add unique constraint for students
ALTER TABLE students ADD CONSTRAINT students_user_id_guruh_nomi_unique UNIQUE (user_id, guruh_nomi);

-- Add unique constraint for lessons
ALTER TABLE lessons ADD CONSTRAINT lessons_oqituvchi_id_guruh_nomi_unique UNIQUE (oqituvchi_id, guruh_nomi);

-- Create function to delete user with cascade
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
$$ LANGUAGE plpgsql;
