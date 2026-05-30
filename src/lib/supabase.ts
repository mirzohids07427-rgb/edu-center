import { createClient } from "@supabase/supabase-js"

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type UserRole = "admin" | "teacher" | "student" | "parent"

export interface AppUser {
  id: string
  ism_familiya: string
  login: string
  role: UserRole
  must_change_password: boolean
}

export interface Student {
  id: string
  user_id: string
  parent_id: string | null
  guruh_nomi: string
  user?: AppUser
}

export interface AttendancePayment {
  id: string
  student_id: string
  sana: string
  keldi_ketdi: boolean
  tolov_status: boolean
}

export interface ExamResult {
  id: string
  student_id: string
  imtihon_nomi: string
  sana: string
  ball: number
  max_ball: number
  foiz: number
  reyting_orindiq: number
}

export interface Lesson {
  id: string
  fan_nomi: string
  oqituvchi_id: string
  guruh_nomi: string
  kunlar: string
  vaqt: string
  oqituvchi?: { ism_familiya: string }
}

export interface LessonRecord {
  id: string
  lesson_id: string
  student_id: string
  sana: string
  qayd: string
  lesson?: Lesson
}

export interface LessonTask {
  id: string
  lesson_id: string
  sarlavha: string
  tavsif: string
  muddat: string | null
  lesson?: Lesson
}

export interface Setting {
  id: string
  kalit: string
  qiymat: string
}
