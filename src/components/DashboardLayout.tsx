import { useState } from "react"
import { useNavigate, useLocation, Link } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  ClipboardList,
  Trophy,
  BookOpen,
  CreditCard,
  LogOut,
  Menu,
  ChevronRight,
  KeyRound,
  MessageSquare,
  ClipboardPenLine,
  Phone,
  Sun,
  Moon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { UserRole } from "@/lib/supabase"

const roleLabels: Record<UserRole, string> = {
  admin: "Admin",
  teacher: "O'qituvchi",
  student: "O'quvchi",
  parent: "Ota-ona",
}

const roleColors: Record<UserRole, string> = {
  admin: "bg-destructive/10 text-destructive",
  teacher: "bg-primary/10 text-primary",
  student: "bg-chart-2/10 text-chart-2",
  parent: "bg-chart-1/10 text-chart-1",
}

function getNavItems(role: UserRole) {
  const base = [{ href: "/dashboard", label: "Asosiy sahifa", icon: LayoutDashboard }]

  if (role === "admin") {
    return [
      ...base,
      { href: "/dashboard/users", label: "Foydalanuvchilar", icon: Users },
      { href: "/dashboard/groups", label: "Guruhlar", icon: ClipboardList },
      { href: "/dashboard/students", label: "O'quvchilar", icon: GraduationCap },
      { href: "/dashboard/manage-lessons", label: "Dars jadvali", icon: BookOpen },
      { href: "/dashboard/contact-settings", label: "Bog'lanish sozlamalari", icon: Phone },
    ]
  }
  if (role === "teacher") {
    return [
      ...base,
      { href: "/dashboard/attendance", label: "Davomat va To'lov", icon: ClipboardList },
      { href: "/dashboard/exams", label: "Imtihon natijalari", icon: Trophy },
      { href: "/dashboard/lesson-notes", label: "Dars qaydlari", icon: MessageSquare },
      { href: "/dashboard/tasks", label: "Vazifalar", icon: ClipboardPenLine },
      { href: "/dashboard/my-lessons", label: "Dars jadvali", icon: BookOpen },
      { href: "/dashboard/contact", label: "Bog'lanish", icon: Phone },
    ]
  }
  if (role === "student") {
    return [
      ...base,
      { href: "/dashboard/my-results", label: "Mening natijalarim", icon: Trophy },
      { href: "/dashboard/my-attendance", label: "Davomad va To'lov", icon: CreditCard },
      { href: "/dashboard/lessons", label: "Dars jadvali", icon: BookOpen },
      { href: "/dashboard/my-tasks", label: "Vazifalar", icon: ClipboardPenLine },
      { href: "/dashboard/contact", label: "Bog'lanish", icon: Phone },
    ]
  }
  if (role === "parent") {
    return [
      ...base,
      { href: "/dashboard/child-results", label: "Farzand natijalari", icon: Trophy },
      { href: "/dashboard/child-lessons", label: "Dars jadvali", icon: BookOpen },
      { href: "/dashboard/child-tasks", label: "Vazifalar", icon: ClipboardPenLine },
      { href: "/dashboard/contact", label: "Bog'lanish", icon: Phone },
    ]
  }
  return base
}

interface NavProps {
  onNavigate?: () => void
}

function NavContent({ onNavigate }: NavProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  if (!user) return null

  const navItems = getNavItems(user.role)

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-4">
        <div className="flex items-center justify-center size-8 rounded-lg bg-primary text-primary-foreground shrink-0">
          <GraduationCap className="size-4" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-semibold text-sm truncate">EduCenter</span>
          <span className="text-xs text-muted-foreground">Repetitorlik tizimi</span>
        </div>
      </div>

      <Separator className="mx-4 w-auto" />

      <nav className="flex flex-col gap-1 p-2 flex-1 mt-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href
          return (
            <Link
              key={item.href}
              to={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              )}
            >
              <item.icon className="size-4 shrink-0" />
              <span className="truncate">{item.label}</span>
              {isActive && <ChevronRight className="ml-auto size-3 shrink-0" />}
            </Link>
          )
        })}
      </nav>

      <Separator className="mx-4 w-auto" />

      <div className="p-3">
        <div className="flex items-center gap-3 px-2 py-2">
          <Avatar className="size-8 shrink-0">
            <AvatarFallback className="text-xs bg-primary/10 text-primary">
              {user.ism_familiya.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-sm font-medium truncate">{user.ism_familiya}</span>
            <Badge variant="outline" className={cn("text-xs w-fit mt-0.5 px-1.5 py-0 h-4", roleColors[user.role])}>
              {roleLabels[user.role]}
            </Badge>
          </div>
        </div>
        <div className="flex flex-col gap-1 mt-1">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-muted-foreground hover:text-foreground gap-2"
            onClick={() => { navigate("/change-password"); onNavigate?.() }}
          >
            <KeyRound className="size-4" />
            Parolni o'zgartirish
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10 gap-2"
            onClick={handleLogout}
          >
            <LogOut className="size-4" />
            Chiqish
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { logout } = useAuth()
  const { theme, setTheme } = useTheme()
  const [mobileOpen, setMobileOpen] = useState(false)

  if (!user) return null

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-sidebar text-sidebar-foreground shrink-0">
        <NavContent />
      </aside>

      {/* Main content */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Top bar */}
        <header className="flex items-center gap-3 px-4 h-14 border-b bg-background shrink-0">
          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0 bg-sidebar text-sidebar-foreground" showCloseButton={false}>
              <SheetHeader className="sr-only">
                <SheetTitle>Navigatsiya</SheetTitle>
              </SheetHeader>
              <NavContent onNavigate={() => setMobileOpen(false)} />
            </SheetContent>
          </Sheet>

          <div className="flex items-center gap-2 md:hidden">
            <GraduationCap className="size-5 text-primary" />
            <span className="font-semibold text-sm">EduCenter</span>
          </div>

          <div className="flex-1" />

          {/* Theme toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="text-muted-foreground hover:text-foreground"
            title={theme === "dark" ? "Kunduzgi rejimga o'tish" : "Tungi rejimga o'tish"}
          >
            {theme === "dark" ? (
              <Sun className="size-5" />
            ) : (
              <Moon className="size-5" />
            )}
          </Button>

          {/* User dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-2">
                <Avatar className="size-6">
                  <AvatarFallback className="text-xs bg-primary/10 text-primary">
                    {user.ism_familiya.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden sm:block text-sm font-medium truncate max-w-28">
                  {user.ism_familiya}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <div className="px-2 py-1.5">
                <p className="text-sm font-medium">{user.ism_familiya}</p>
                <p className="text-xs text-muted-foreground">{roleLabels[user.role]}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate("/change-password")}>
                <KeyRound className="size-4 mr-2" />
                Parolni o'zgartirish
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={handleLogout}>
                <LogOut className="size-4 mr-2" />
                Chiqish
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
