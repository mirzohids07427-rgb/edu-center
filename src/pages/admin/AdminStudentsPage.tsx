import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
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
import { GraduationCap, Plus, RefreshCw, Trash2, Pencil, Search } from "lucide-react"

interface StudentRow {
  id: string
  user_id: string
  parent_id: string | null
  guruh_nomi: string
  user: { ism_familiya: string; login: string } | null
  parent: { ism_familiya: string } | null
}

interface GroupOption {
  id: string
  nomi: string
}

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<StudentRow[]>([])
  const [filteredStudents, setFilteredStudents] = useState<StudentRow[]>([])
  const [groups, setGroups] = useState<GroupOption[]>([])
  const [studentUsers, setStudentUsers] = useState<{ id: string; ism_familiya: string }[]>([])
  const [parentUsers, setParentUsers] = useState<{ id: string; ism_familiya: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [openDialog, setOpenDialog] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [error, setError] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [filterGroup, setFilterGroup] = useState<string>("all")

  const [form, setForm] = useState({
    user_id: "",
    parent_id: "",
    guruh_nomi: "",
  })

  const fetchData = async () => {
    setLoading(true)
    const [studentsRes, groupsRes, studentUsersRes, parentUsersRes] = await Promise.all([
      supabase
        .from("students")
        .select("id, user_id, parent_id, guruh_nomi, user:users!students_user_id_fkey(ism_familiya, login), parent:users!students_parent_id_fkey(ism_familiya)")
        .order("created_at", { ascending: false }),
      supabase.from("groups").select("id, nomi").eq("faol", true).order("nomi"),
      supabase.from("users").select("id, ism_familiya").eq("role", "student"),
      supabase.from("users").select("id, ism_familiya").eq("role", "parent"),
    ])
    setStudents((studentsRes.data as unknown as StudentRow[]) || [])
    setGroups(groupsRes.data || [])
    setStudentUsers(studentUsersRes.data || [])
    setParentUsers(parentUsersRes.data || [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  // Filter and sort students
  useEffect(() => {
    let filtered = students.filter((s) => {
      const matchesSearch = (s.user?.ism_familiya || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.user?.login || "").toLowerCase().includes(searchTerm.toLowerCase())
      const matchesGroup = filterGroup === "all" || s.guruh_nomi === filterGroup
      return matchesSearch && matchesGroup
    })

    // Sort by group name
    filtered.sort((a, b) => a.guruh_nomi.localeCompare(b.guruh_nomi))

    setFilteredStudents(filtered)
  }, [students, searchTerm, filterGroup])

  const openCreate = () => {
    setEditingId(null)
    setForm({ user_id: "", parent_id: "", guruh_nomi: "" })
    setError("")
    setOpenDialog(true)
  }

  const openEdit = (s: StudentRow) => {
    setEditingId(s.id)
    setForm({
      user_id: s.user_id,
      parent_id: s.parent_id || "",
      guruh_nomi: s.guruh_nomi,
    })
    setError("")
    setOpenDialog(true)
  }

  const handleSave = async () => {
    setError("")
    if (!form.user_id || !form.guruh_nomi) {
      setError("O'quvchi va guruhni tanlang")
      return
    }
    setSaving(true)

    try {
      const payload = {
        user_id: form.user_id,
        parent_id: form.parent_id || null,
        guruh_nomi: form.guruh_nomi,
      }

      if (editingId) {
        const { error: err } = await supabase.from("students").update(payload).eq("id", editingId)
        if (err) throw err
      } else {
        const { error: err } = await supabase.from("students").insert(payload)
        if (err) {
          // Check if it's a unique constraint violation
          if (err.message.includes("students_user_id_guruh_nomi_unique")) {
            setError("Bu o'quvchi allaqachon shu guruhga qo'shilgan")
          } else {
            setError(err.message)
          }
          setSaving(false)
          return
        }
      }
    } catch (err: unknown) {
      const error = err as { message?: string }
      setError(error.message || "Xatolik yuz berdi")
      setSaving(false)
      return
    }

    setSaving(false)
    setOpenDialog(false)
    fetchData()
  }

  const handleDelete = async (id: string) => {
    setDeleting(id)
    await supabase.from("students").delete().eq("id", id)
    setDeleting(null)
    fetchData()
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="scroll-m-20 text-2xl font-bold tracking-tight flex items-center gap-2">
            <GraduationCap className="size-6 text-primary" />
            O'quvchilar
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            O'quvchilar ro'yxati va guruh ma'lumotlari
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchData}>
            <RefreshCw className="size-4 mr-1.5" />
            Yangilash
          </Button>
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-4 mr-1.5" />
            O'quvchi qo'shish
          </Button>
        </div>
      </div>

      <div className="flex gap-4 flex-col sm:flex-row">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="O'quvchi nomi yoki loginni qidiring..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={filterGroup} onValueChange={setFilterGroup}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Barcha guruhlar</SelectItem>
            {groups.map((g) => (
              <SelectItem key={g.id} value={g.nomi}>{g.nomi}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 flex flex-col gap-3">
              {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>O'quvchi</TableHead>
                    <TableHead>Login</TableHead>
                    <TableHead>Guruh</TableHead>
                    <TableHead>Ota-ona</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                        <div className="flex flex-col items-center gap-2">
                          <GraduationCap className="size-8 text-muted-foreground/50" />
                          <span>Hozircha o'quvchilar yo'q</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredStudents.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="font-medium">{s.user?.ism_familiya || "—"}</TableCell>
                        <TableCell className="text-muted-foreground font-mono text-sm">{s.user?.login || "—"}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{s.guruh_nomi}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {s.parent?.ism_familiya || "—"}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon-sm" onClick={() => openEdit(s)}>
                              <Pencil className="size-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-muted-foreground hover:text-destructive"
                              disabled={deleting === s.id}
                              onClick={() => handleDelete(s.id)}
                            >
                              {deleting === s.id ? <Spinner /> : <Trash2 className="size-3.5" />}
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
            <DialogTitle>{editingId ? "O'quvchini tahrirlash" : "O'quvchi qo'shish"}</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-2">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex flex-col gap-2">
              <Label>O'quvchi (foydalanuvchi)</Label>
              <Select value={form.user_id} onValueChange={(v) => setForm({ ...form, user_id: v })} disabled={!!editingId}>
                <SelectTrigger>
                  <SelectValue placeholder="O'quvchini tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {studentUsers.map((u) => (
                    <SelectItem key={u.id} value={u.id}>{u.ism_familiya}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label>Ota-ona</Label>
              <Select value={form.parent_id} onValueChange={(v) => setForm({ ...form, parent_id: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Ota-onani tanlang" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Belgilanmagan</SelectItem>
                  {parentUsers.map((u) => (
                    <SelectItem key={u.id} value={u.id}>{u.ism_familiya}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label>Guruh</Label>
              <Select value={form.guruh_nomi} onValueChange={(v) => setForm({ ...form, guruh_nomi: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Guruhni tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {groups.map((g) => (
                    <SelectItem key={g.id} value={g.nomi}>{g.nomi}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {groups.length === 0 && (
                <p className="text-xs text-destructive">Avval guruh yarating</p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenDialog(false)}>
              Bekor qilish
            </Button>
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
