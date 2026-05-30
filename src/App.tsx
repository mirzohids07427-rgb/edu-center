import React from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { AuthProvider, useAuth } from "@/context/AuthContext"
import { supabase } from "@/lib/supabase"
import DashboardLayout from "@/components/DashboardLayout"
import LoginPage from "@/pages/LoginPage"
import ChangePasswordPage from "@/pages/ChangePasswordPage"
import DashboardHomePage from "@/pages/DashboardHomePage"
import AdminUsersPage from "@/pages/admin/AdminUsersPage"
import AdminStudentsPage from "@/pages/admin/AdminStudentsPage"
import AdminLessonsPage from "@/pages/admin/AdminLessonsPage"
import AdminGroupsPage from "@/pages/admin/AdminGroupsPage"
import AdminContactSettingsPage from "@/pages/admin/AdminContactSettingsPage"
import TeacherAttendancePage from "@/pages/teacher/TeacherAttendancePage"
import TeacherExamsPage from "@/pages/teacher/TeacherExamsPage"
import TeacherLessonNotesPage from "@/pages/teacher/TeacherLessonNotesPage"
import TeacherTasksPage from "@/pages/teacher/TeacherTasksPage"
import StudentResultsPage from "@/pages/student/StudentResultsPage"
import StudentAttendancePage from "@/pages/student/StudentAttendancePage"
import StudentLessonsPage from "@/pages/student/StudentLessonsPage"
import ParentDashboardPage from "@/pages/parent/ParentDashboardPage"
import LessonsViewPage from "@/pages/shared/LessonsViewPage"
import TasksViewPage from "@/pages/shared/TasksViewPage"
import ContactPage from "@/pages/shared/ContactPage"

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function RequirePasswordChange({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  if (user.must_change_password) return <Navigate to="/change-password" replace />
  return <>{children}</>
}

function TeacherLessonsView() {
  const { user } = useAuth()
  return <LessonsViewPage filterOqituvchiId={user?.id} title="Mening darslarim" subtitle="Sizga biriktirilgan darslar" />
}

function ParentLessonsView() {
  const { user } = useAuth()
  const [guruhNomi, setGuruhNomi] = React.useState<string[] | undefined>()

  React.useEffect(() => {
    if (!user) return
    supabase.from("students").select("guruh_nomi").eq("parent_id", user.id)
      .then(({ data }) => {
        if (data) {
          const names = (data as unknown as { guruh_nomi: string }[]).map((d) => d.guruh_nomi)
          setGuruhNomi(names.length > 0 ? names : undefined)
        }
      })
  }, [user])

  // Filter only active groups
  const [activeGuruhNomi, setActiveGuruhNomi] = React.useState<string[] | undefined>()

  React.useEffect(() => {
    if (!guruhNomi || guruhNomi.length === 0) { setActiveGuruhNomi(undefined); return }
    supabase.from("groups").select("nomi").eq("faol", true).in("nomi", guruhNomi)
      .then(({ data }) => {
        const activeNames = (data as { nomi: string }[] || []).map((g) => g.nomi)
        setActiveGuruhNomi(activeNames.length > 0 ? activeNames : undefined)
      })
  }, [guruhNomi])

  return <LessonsViewPage filterGuruhNomi={activeGuruhNomi} title="Farzand darslari" subtitle="Farzandingizning dars jadvali" />
}

function StudentTasksView() {
  const { user } = useAuth()
  const [guruhNomi, setGuruhNomi] = React.useState<string[] | undefined>()

  React.useEffect(() => {
    if (!user) return
    supabase.from("students").select("guruh_nomi").eq("user_id", user.id)
      .then(({ data }) => {
        if (data) {
          const names = (data as unknown as { guruh_nomi: string }[]).map((d) => d.guruh_nomi)
          setGuruhNomi(names.length > 0 ? names : undefined)
        }
      })
  }, [user])

  const [activeGuruhNomi, setActiveGuruhNomi] = React.useState<string[] | undefined>()

  React.useEffect(() => {
    if (!guruhNomi || guruhNomi.length === 0) { setActiveGuruhNomi(undefined); return }
    supabase.from("groups").select("nomi").eq("faol", true).in("nomi", guruhNomi)
      .then(({ data }) => {
        const activeNames = (data as { nomi: string }[] || []).map((g) => g.nomi)
        setActiveGuruhNomi(activeNames.length > 0 ? activeNames : undefined)
      })
  }, [guruhNomi])

  return <TasksViewPage guruhNomi={activeGuruhNomi} title="Vazifalar" subtitle="Guruhingizdagi topshiriqlar" />
}

function ParentTasksView() {
  const { user } = useAuth()
  const [guruhNomi, setGuruhNomi] = React.useState<string[] | undefined>()

  React.useEffect(() => {
    if (!user) return
    supabase.from("students").select("guruh_nomi").eq("parent_id", user.id)
      .then(({ data }) => {
        if (data) {
          const names = (data as unknown as { guruh_nomi: string }[]).map((d) => d.guruh_nomi)
          setGuruhNomi(names.length > 0 ? names : undefined)
        }
      })
  }, [user])

  const [activeGuruhNomi, setActiveGuruhNomi] = React.useState<string[] | undefined>()

  React.useEffect(() => {
    if (!guruhNomi || guruhNomi.length === 0) { setActiveGuruhNomi(undefined); return }
    supabase.from("groups").select("nomi").eq("faol", true).in("nomi", guruhNomi)
      .then(({ data }) => {
        const activeNames = (data as { nomi: string }[] || []).map((g) => g.nomi)
        setActiveGuruhNomi(activeNames.length > 0 ? activeNames : undefined)
      })
  }, [guruhNomi])

  return <TasksViewPage guruhNomi={activeGuruhNomi} title="Farzand vazifalari" subtitle="Farzandingiz guruhining topshiriqlari" />
}

function AppRoutes() {
  const { user, loading } = useAuth()
  if (loading) return null

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/change-password" element={<RequireAuth><ChangePasswordPage /></RequireAuth>} />
      <Route path="/dashboard" element={<RequirePasswordChange><DashboardLayout><DashboardHomePage /></DashboardLayout></RequirePasswordChange>} />

      {/* Admin */}
      <Route path="/dashboard/users" element={<RequirePasswordChange><DashboardLayout><AdminUsersPage /></DashboardLayout></RequirePasswordChange>} />
      <Route path="/dashboard/students" element={<RequirePasswordChange><DashboardLayout><AdminStudentsPage /></DashboardLayout></RequirePasswordChange>} />
      <Route path="/dashboard/manage-lessons" element={<RequirePasswordChange><DashboardLayout><AdminLessonsPage /></DashboardLayout></RequirePasswordChange>} />
      <Route path="/dashboard/groups" element={<RequirePasswordChange><DashboardLayout><AdminGroupsPage /></DashboardLayout></RequirePasswordChange>} />
      <Route path="/dashboard/contact-settings" element={<RequirePasswordChange><DashboardLayout><AdminContactSettingsPage /></DashboardLayout></RequirePasswordChange>} />

      {/* Teacher */}
      <Route path="/dashboard/attendance" element={<RequirePasswordChange><DashboardLayout><TeacherAttendancePage /></DashboardLayout></RequirePasswordChange>} />
      <Route path="/dashboard/exams" element={<RequirePasswordChange><DashboardLayout><TeacherExamsPage /></DashboardLayout></RequirePasswordChange>} />
      <Route path="/dashboard/lesson-notes" element={<RequirePasswordChange><DashboardLayout><TeacherLessonNotesPage /></DashboardLayout></RequirePasswordChange>} />
      <Route path="/dashboard/tasks" element={<RequirePasswordChange><DashboardLayout><TeacherTasksPage /></DashboardLayout></RequirePasswordChange>} />
      <Route path="/dashboard/my-lessons" element={<RequirePasswordChange><DashboardLayout><TeacherLessonsView /></DashboardLayout></RequirePasswordChange>} />

      {/* Student */}
      <Route path="/dashboard/my-results" element={<RequirePasswordChange><DashboardLayout><StudentResultsPage /></DashboardLayout></RequirePasswordChange>} />
      <Route path="/dashboard/my-attendance" element={<RequirePasswordChange><DashboardLayout><StudentAttendancePage /></DashboardLayout></RequirePasswordChange>} />
      <Route path="/dashboard/lessons" element={<RequirePasswordChange><DashboardLayout><StudentLessonsPage /></DashboardLayout></RequirePasswordChange>} />
      <Route path="/dashboard/my-tasks" element={<RequirePasswordChange><DashboardLayout><StudentTasksView /></DashboardLayout></RequirePasswordChange>} />
      <Route path="/dashboard/contact" element={<RequirePasswordChange><DashboardLayout><ContactPage /></DashboardLayout></RequirePasswordChange>} />

      {/* Parent */}
      <Route path="/dashboard/child-results" element={<RequirePasswordChange><DashboardLayout><ParentDashboardPage /></DashboardLayout></RequirePasswordChange>} />
      <Route path="/dashboard/child-lessons" element={<RequirePasswordChange><DashboardLayout><ParentLessonsView /></DashboardLayout></RequirePasswordChange>} />
      <Route path="/dashboard/child-tasks" element={<RequirePasswordChange><DashboardLayout><ParentTasksView /></DashboardLayout></RequirePasswordChange>} />
      <Route path="/dashboard/contact" element={<RequirePasswordChange><DashboardLayout><ContactPage /></DashboardLayout></RequirePasswordChange>} />

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
