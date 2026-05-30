import { useEffect, useState } from "react"
import { supabase, type AppUser, type UserRole } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { Users, Plus, RefreshCw, Trash2, Pencil, Search } from "lucide-react"

const roleLabels: Record<UserRole, string> = {
  admin: "Admin",
  teacher: "O'qituvchi",
  student: "O'quvchi",
  parent: "Ota-ona",
}

const roleBadgeVariant: Record<UserRole, "default" | "secondary" | "outline" | "destructive"> = {
  admin: "destructive",
  teacher: "default",
  student: "secondary",
  parent: "outline",
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AppUser[]>([])
  const [filteredUsers, setFilteredUsers] = useState<AppUser[]>([])
  const [loading, setLoading] = useState(true)
  const [openDialog, setOpenDialog] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [error, setError] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [filterRole, setFilterRole] = useState<UserRole | "all">("all")
  const [sortBy, setSortBy] = useState<"name" | "role" | "date">("date")

  const [form, setForm] = useState({
    ism_familiya: "",
    login: "",
    password: "",
    role: "student" as UserRole,
    must_change_password: true,
  })

  const fetchUsers = async () => {
    setLoading(true)
    const { data } = await supabase
      .from("users")
      .select("id, ism_familiya, login, role, must_change_password")
      .order("created_at", { ascending: false })
    setUsers((data as AppUser[]) || [])
    setLoading(false)
  }

  useEffect(() => { fetchUsers() }, [])

  // Filter and sort users
  useEffect(() => {
    let filtered = users.filter((u) => {
      const matchesSearch = u.ism_familiya.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.login.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesRole = filterRole === "all" || u.role === filterRole
      return matchesSearch && matchesRole
    })

    filtered.sort((a, b) => {
      if (sortBy === "name") {
        return a.ism_familiya.localeCompare(b.ism_familiya)
      } else if (sortBy === "role") {
        return a.role.localeCompare(b.role)
      }
      return 0
    })

    setFilteredUsers(filtered)
  }, [users, searchTerm, filterRole, sortBy])

  const openCreate = () => {
    setEditingId(null)
    setForm({ ism_familiya: "", login: "", password: "", role: "student", must_change_password: true })
    setError("")
    setOpenDialog(true)
  }

  const openEdit = (u: AppUser) => {
    setEditingId(u.id)
    setForm({
      ism_familiya: u.ism_familiya,
      login: u.login,
      password: "",
      role: u.role,
      must_change_password: u.must_change_password,
    })
    setError("")
    setOpenDialog(true)
  }

  const handleSave = async () => {
    setError("")
    if (!form.ism_familiya || !form.login) {
      setError("Ism va loginni to'ldiring")
      return
    }
    if (!editingId && !form.password) {
      setError("Parolni to'ldiring")
      return
    }
    setSaving(true)

    if (editingId) {
      const updateData: Record<string, unknown> = {
        ism_familiya: form.ism_familiya,
        login: form.login,
        role: form.role,
        must_change_password: form.must_change_password,
      }
      if (form.password) updateData.password_hash = form.password
      const { error: err } = await supabase.from("users").update(updateData).eq("id", editingId)
      setSaving(false)
      if (err) { setError(err.message); return }
    } else {
      const { error: err } = await supabase.from("users").insert({
        ism_familiya: form.ism_familiya,
        login: form.login,
        password_hash: form.password,
        role: form.role,
        must_change_password: form.must_change_password,
      })
      setSaving(false)
      if (err) { setError(err.message); return }
    }

    setOpenDialog(false)
    fetchUsers()
  }

  const handleDelete = async (id: string) => {
    setDeleting(id)
    await supabase.rpc("delete_user_cascade", { p_user_id: id })
    setDeleting(null)
    fetchUsers()
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="scroll-m-20 text-2xl font-bold tracking-tight flex items-center gap-2">
            <Users className="size-6 text-primary" />
            Foydalanuvchilar
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Tizim foydalanuvchilarini boshqarish
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchUsers}>
            <RefreshCw className="size-4 mr-1.5" />
            Yangilash
          </Button>
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-4 mr-1.5" />
            Yangi foydalanuvchi
          </Button>
        </div>
      </div>

      <div className="flex gap-4 flex-col sm:flex-row">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Ism, familiya yoki loginni qidiring..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={filterRole} onValueChange={(v) => setFilterRole(v as UserRole | "all")}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Barcha rollar</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
            <SelectItem value="teacher">O'qituvchi</SelectItem>
            <SelectItem value="student">O'quvchi</SelectItem>
            <SelectItem value="parent">Ota-ona</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={(v) => setSortBy(v as "name" | "role" | "date")}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="date">Sana (yangi)</SelectItem>
            <SelectItem value="name">Ism bo'yicha</SelectItem>
            <SelectItem value="role">Rol bo'yicha</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 flex flex-col gap-3">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ism Familiya</TableHead>
                    <TableHead>Login</TableHead>
                    <TableHead>Rol</TableHead>
                    <TableHead>Parol holati</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground py-8">Foydalanuvchilar yo'q</TableCell>
                    </TableRow>
                  ) : (
                    filteredUsers.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell className="font-medium">{u.ism_familiya}</TableCell>
                        <TableCell className="text-muted-foreground font-mono text-sm">{u.login}</TableCell>
                        <TableCell>
                          <Badge variant={roleBadgeVariant[u.role]}>
                            {roleLabels[u.role]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {u.must_change_password ? (
                            <Badge variant="outline" className="text-chart-5 border-chart-5/30">
                              O'zgartirish kerak
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-chart-2 border-chart-2/30">
                              Yangilangan
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon-sm" onClick={() => openEdit(u)}>
                              <Pencil className="size-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-muted-foreground hover:text-destructive"
                              disabled={deleting === u.id}
                              onClick={() => handleDelete(u.id)}
                            >
                              {deleting === u.id ? <Spinner /> : <Trash2 className="size-3.5" />}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? "Foydalanuvchini tahrirlash" : "Yangi foydalanuvchi"}</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-2">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex flex-col gap-2">
              <Label>Ism Familiya</Label>
              <Input placeholder="Abdullayev Sardor" value={form.ism_familiya} onChange={(e) => setForm({ ...form, ism_familiya: e.target.value })} />
            </div>

            <div className="flex flex-col gap-2">
              <Label>Login</Label>
              <Input placeholder="sardor123" value={form.login} onChange={(e) => setForm({ ...form, login: e.target.value })} />
            </div>

            <div className="flex flex-col gap-2">
              <Label>{editingId ? "Yangi parol (bo'sh qoldirilsa o'zgarmaydi)" : "Boshlang'ich parol"}</Label>
              <Input type="password" placeholder="Parol" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>

            <div className="flex flex-col gap-2">
              <Label>Rol</Label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v as UserRole })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="teacher">O'qituvchi</SelectItem>
                  <SelectItem value="student">O'quvchi</SelectItem>
                  <SelectItem value="parent">Ota-ona</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <Label>Birinchi kirishda parol o'zgartirsin</Label>
              <Switch checked={form.must_change_password} onCheckedChange={(v) => setForm({ ...form, must_change_password: v })} />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenDialog(false)}>Bekor qilish</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? <Spinner className="mr-2" /> : null}
              Saqlash
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
