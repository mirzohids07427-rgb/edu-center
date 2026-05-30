import { useAuth } from "@/context/AuthContext"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useNavigate } from "react-router-dom"
import {
  GraduationCap,
  Users,
  ClipboardList,
  Trophy,
  CreditCard,
  BookOpen,
  ArrowRight,
  ClipboardPenLine,
  Phone,
} from "lucide-react"
import type { UserRole } from "@/lib/supabase"

const roleLabels: Record<UserRole, string> = {
  admin: "Admin",
  teacher: "O'qituvchi",
  student: "O'quvchi",
  parent: "Ota-ona",
}

const roleDescriptions: Record<UserRole, string> = {
  admin: "Tizim administratori. Barcha ma'lumotlarni boshqaring.",
  teacher: "O'qituvchi paneli. Davomat, imtihon va vazifalarni boshqaring.",
  student: "O'quvchi paneli. Natijalaringiz va darslaringizni ko'ring.",
  parent: "Ota-ona paneli. Farzandingiz haqida ma'lumot oling.",
}

function AdminCards({ navigate }: { navigate: (p: string) => void }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <Card className="cursor-pointer hover:shadow-md transition-shadow border-primary/20 bg-primary/5" onClick={() => navigate("/dashboard/users")}>
        <CardContent className="pt-5 pb-5 flex items-center gap-4">
          <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <Users className="size-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">Foydalanuvchilar</p>
            <p className="text-sm text-muted-foreground">Boshqarish</p>
          </div>
          <ArrowRight className="size-4 text-muted-foreground shrink-0" />
        </CardContent>
      </Card>
      <Card className="cursor-pointer hover:shadow-md transition-shadow border-chart-1/20 bg-chart-1/5" onClick={() => navigate("/dashboard/groups")}>
        <CardContent className="pt-5 pb-5 flex items-center gap-4">
          <div className="size-12 rounded-xl bg-chart-1/10 flex items-center justify-center shrink-0">
            <ClipboardList className="size-6 text-chart-1" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">Guruhlar</p>
            <p className="text-sm text-muted-foreground">Yaratish va boshqarish</p>
          </div>
          <ArrowRight className="size-4 text-muted-foreground shrink-0" />
        </CardContent>
      </Card>
      <Card className="cursor-pointer hover:shadow-md transition-shadow border-chart-2/20 bg-chart-2/5" onClick={() => navigate("/dashboard/students")}>
        <CardContent className="pt-5 pb-5 flex items-center gap-4">
          <div className="size-12 rounded-xl bg-chart-2/10 flex items-center justify-center shrink-0">
            <GraduationCap className="size-6 text-chart-2" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">O'quvchilar</p>
            <p className="text-sm text-muted-foreground">Guruhga biriktirish</p>
          </div>
          <ArrowRight className="size-4 text-muted-foreground shrink-0" />
        </CardContent>
      </Card>
      <Card className="cursor-pointer hover:shadow-md transition-shadow border-chart-4/20 bg-chart-4/5" onClick={() => navigate("/dashboard/manage-lessons")}>
        <CardContent className="pt-5 pb-5 flex items-center gap-4">
          <div className="size-12 rounded-xl bg-chart-4/10 flex items-center justify-center shrink-0">
            <BookOpen className="size-6 text-chart-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">Dars jadvali</p>
            <p className="text-sm text-muted-foreground">Boshqarish</p>
          </div>
          <ArrowRight className="size-4 text-muted-foreground shrink-0" />
        </CardContent>
      </Card>
      <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/dashboard/contact-settings")}>
        <CardContent className="pt-5 pb-5 flex items-center gap-4">
          <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <Phone className="size-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">Bog'lanish sozlamalari</p>
            <p className="text-sm text-muted-foreground">Telegram va telefon</p>
          </div>
          <ArrowRight className="size-4 text-muted-foreground shrink-0" />
        </CardContent>
      </Card>
    </div>
  )
}

function TeacherCards({ navigate }: { navigate: (p: string) => void }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/dashboard/attendance")}>
        <CardContent className="pt-5 pb-5 flex items-center gap-4">
          <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <ClipboardList className="size-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">Davomat va To'lov</p>
            <p className="text-sm text-muted-foreground">Bugungi qayd</p>
          </div>
          <ArrowRight className="size-4 text-muted-foreground shrink-0" />
        </CardContent>
      </Card>
      <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/dashboard/exams")}>
        <CardContent className="pt-5 pb-5 flex items-center gap-4">
          <div className="size-12 rounded-xl bg-chart-4/10 flex items-center justify-center shrink-0">
            <Trophy className="size-6 text-chart-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">Imtihon natijalari</p>
            <p className="text-sm text-muted-foreground">Ballarni kiritish</p>
          </div>
          <ArrowRight className="size-4 text-muted-foreground shrink-0" />
        </CardContent>
      </Card>
      <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/dashboard/tasks")}>
        <CardContent className="pt-5 pb-5 flex items-center gap-4">
          <div className="size-12 rounded-xl bg-chart-2/10 flex items-center justify-center shrink-0">
            <ClipboardPenLine className="size-6 text-chart-2" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">Vazifalar</p>
            <p className="text-sm text-muted-foreground">Topshiriqlar</p>
          </div>
          <ArrowRight className="size-4 text-muted-foreground shrink-0" />
        </CardContent>
      </Card>
      <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/dashboard/lesson-notes")}>
        <CardContent className="pt-5 pb-5 flex items-center gap-4">
          <div className="size-12 rounded-xl bg-chart-1/10 flex items-center justify-center shrink-0">
            <BookOpen className="size-6 text-chart-1" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">Dars qaydlari</p>
            <p className="text-sm text-muted-foreground">O'quvchilar uchun</p>
          </div>
          <ArrowRight className="size-4 text-muted-foreground shrink-0" />
        </CardContent>
      </Card>
      <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/dashboard/my-lessons")}>
        <CardContent className="pt-5 pb-5 flex items-center gap-4">
          <div className="size-12 rounded-xl bg-chart-3/10 flex items-center justify-center shrink-0">
            <BookOpen className="size-6 text-chart-3" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">Dars jadvali</p>
            <p className="text-sm text-muted-foreground">Mening darslarim</p>
          </div>
          <ArrowRight className="size-4 text-muted-foreground shrink-0" />
        </CardContent>
      </Card>
      <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/dashboard/contact")}>
        <CardContent className="pt-5 pb-5 flex items-center gap-4">
          <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <Phone className="size-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">Bog'lanish</p>
            <p className="text-sm text-muted-foreground">Admin bilan</p>
          </div>
          <ArrowRight className="size-4 text-muted-foreground shrink-0" />
        </CardContent>
      </Card>
    </div>
  )
}

function StudentCards({ navigate }: { navigate: (p: string) => void }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/dashboard/my-results")}>
        <CardContent className="pt-5 pb-5 flex items-center gap-4">
          <div className="size-12 rounded-xl bg-chart-4/10 flex items-center justify-center shrink-0">
            <Trophy className="size-6 text-chart-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">Natijalarim</p>
            <p className="text-sm text-muted-foreground">Ballar va reyting</p>
          </div>
        </CardContent>
      </Card>
      <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/dashboard/my-attendance")}>
        <CardContent className="pt-5 pb-5 flex items-center gap-4">
          <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <CreditCard className="size-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">Davomat</p>
            <p className="text-sm text-muted-foreground">Va to'lov holati</p>
          </div>
        </CardContent>
      </Card>
      <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/dashboard/lessons")}>
        <CardContent className="pt-5 pb-5 flex items-center gap-4">
          <div className="size-12 rounded-xl bg-chart-2/10 flex items-center justify-center shrink-0">
            <BookOpen className="size-6 text-chart-2" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">Dars jadvali</p>
            <p className="text-sm text-muted-foreground">Jadval va qaydlar</p>
          </div>
        </CardContent>
      </Card>
      <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/dashboard/my-tasks")}>
        <CardContent className="pt-5 pb-5 flex items-center gap-4">
          <div className="size-12 rounded-xl bg-chart-1/10 flex items-center justify-center shrink-0">
            <ClipboardPenLine className="size-6 text-chart-1" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">Vazifalar</p>
            <p className="text-sm text-muted-foreground">Topshiriqlar</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function ParentCards({ navigate }: { navigate: (p: string) => void }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/dashboard/child-results")}>
        <CardContent className="pt-5 pb-5 flex items-center gap-4">
          <div className="size-12 rounded-xl bg-chart-4/10 flex items-center justify-center shrink-0">
            <Trophy className="size-6 text-chart-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">Natijalar</p>
            <p className="text-sm text-muted-foreground">Imtihon va qaydlar</p>
          </div>
        </CardContent>
      </Card>
      <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/dashboard/child-lessons")}>
        <CardContent className="pt-5 pb-5 flex items-center gap-4">
          <div className="size-12 rounded-xl bg-chart-2/10 flex items-center justify-center shrink-0">
            <BookOpen className="size-6 text-chart-2" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">Dars jadvali</p>
            <p className="text-sm text-muted-foreground">Farzand darslari</p>
          </div>
        </CardContent>
      </Card>
      <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/dashboard/child-tasks")}>
        <CardContent className="pt-5 pb-5 flex items-center gap-4">
          <div className="size-12 rounded-xl bg-chart-1/10 flex items-center justify-center shrink-0">
            <ClipboardPenLine className="size-6 text-chart-1" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">Vazifalar</p>
            <p className="text-sm text-muted-foreground">Topshiriqlar</p>
          </div>
        </CardContent>
      </Card>
      <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/dashboard/contact")}>
        <CardContent className="pt-5 pb-5 flex items-center gap-4">
          <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <Phone className="size-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">Bog'lanish</p>
            <p className="text-sm text-muted-foreground">Admin bilan</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function DashboardHomePage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  if (!user) return null

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="scroll-m-20 text-2xl font-bold tracking-tight">
            Xush kelibsiz, {user.ism_familiya}!
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {roleDescriptions[user.role]}
          </p>
        </div>
        <Badge variant="outline" className="shrink-0">
          {roleLabels[user.role]}
        </Badge>
      </div>

      {user.role === "admin" && <AdminCards navigate={navigate} />}
      {user.role === "teacher" && <TeacherCards navigate={navigate} />}
      {user.role === "student" && <StudentCards navigate={navigate} />}
      {user.role === "parent" && <ParentCards navigate={navigate} />}
    </div>
  )
}
