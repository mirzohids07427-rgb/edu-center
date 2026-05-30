import { useEffect, useState } from "react"
import { supabase, type Lesson } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { BookOpen, Plus, RefreshCw, Trash2, Pencil } from "lucide-react"

interface TeacherOption {
  id: string
  ism_familiya: string
}

interface GroupOption {
  id: string
  nomi: string
}

export default function AdminLessonsPage() {
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [teachers, setTeachers] = useState<TeacherOption[]>([])
  const [groups, setGroups] = useState<GroupOption[]>([])
  const [loading, setLoading] = useState(true)
  const [openDialog, setOpenDialog] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const [form, setForm] = useState({
    fan_nomi: "",
    oqituvchi_id: "",
    guruh_nomi: "",
    kunlar: "",
    vaqt: "",
  })

  const fetchData = async () => {
    setLoading(true)
    const [lessonsRes, teachersRes, groupsRes] = await Promise.all([
      supabase
        .from("lessons")
        .select("id, fan_nomi, oqituvchi_id, guruh_nomi, kunlar, vaqt, oqituvchi:users!lessons_oqituvchi_id_fkey(ism_familiya)")
        .order("fan_nomi"),
      supabase.from("users").select("id, ism_familiya").eq("role", "teacher"),
      supabase.from("groups").select("id, nomi").eq("faol", true).order("nomi"),
    ])
    setLessons((lessonsRes.data as unknown as Lesson[]) || [])
    setTeachers(teachersRes.data || [])
    setGroups(groupsRes.data || [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const openCreate = () => {
    setEditingId(null)
    setForm({ fan_nomi: "", oqituvchi_id: "", guruh_nomi: "", kunlar: "", vaqt: "" })
    setError("")
    setOpenDialog(true)
  }

  const openEdit = (lesson: Lesson) => {
    setEditingId(lesson.id)
    setForm({
      fan_nomi: lesson.fan_nomi,
      oqituvchi_id: lesson.oqituvchi_id,
      guruh_nomi: lesson.guruh_nomi,
      kunlar: lesson.kunlar,
      vaqt: lesson.vaqt,
    })
    setError("")
    setOpenDialog(true)
  }

  const handleSave = async () => {
    setError("")
    if (!form.fan_nomi || !form.oqituvchi_id || !form.guruh_nomi) {
      setError("Fan, o'qituvchi va guruh nomini to'ldiring")
      return
    }
    setSaving(true)

    try {
      if (editingId) {
        const { error: updateError } = await supabase
          .from("lessons")
          .update(form)
          .eq("id", editingId)
        if (updateError) throw updateError
      } else {
        const { error: insertError } = await supabase.from("lessons").insert(form)
        if (insertError) {
          // Check if it's a unique constraint violation
          if (insertError.message.includes("lessons_oqituvchi_id_guruh_nomi_unique")) {
            setError("Bu o'qituvchi allaqachon shu guruhga biriktirilgan")
          } else {
            setError(insertError.message)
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
    await supabase.from("lessons").delete().eq("id", id)
    fetchData()
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="scroll-m-20 text-2xl font-bold tracking-tight flex items-center gap-2">
            <BookOpen className="size-6 text-primary" />
            Dars jadvali
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Darslarni qo'shing, tahrirlang va boshqaring
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchData}>
            <RefreshCw className="size-4 mr-1.5" />
            Yangilash
          </Button>
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-4 mr-1.5" />
            Yangi dars
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 flex flex-col gap-3">
              {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : lessons.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
              <BookOpen className="size-10 opacity-40" />
              <p>Hozircha darslar yo'q</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fan</TableHead>
                    <TableHead>O'qituvchi</TableHead>
                    <TableHead>Guruh</TableHead>
                    <TableHead>Kunlar</TableHead>
                    <TableHead>Vaqt</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lessons.map((l) => (
                    <TableRow key={l.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <BookOpen className="size-4 text-primary shrink-0" />
                          {l.fan_nomi}
                        </div>
                      </TableCell>
                      <TableCell>{l.oqituvchi?.ism_familiya || "—"}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{l.guruh_nomi}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{l.kunlar}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{l.vaqt}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon-sm" onClick={() => openEdit(l)}>
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-muted-foreground hover:text-destructive"
                            onClick={() => handleDelete(l.id)}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? "Darsni tahrirlash" : "Yangi dars qo'shish"}</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-2">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex flex-col gap-2">
              <Label>Fan nomi</Label>
              <Input
                placeholder="Matematika"
                value={form.fan_nomi}
                onChange={(e) => setForm({ ...form, fan_nomi: e.target.value })}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label>O'qituvchi</Label>
              <Select value={form.oqituvchi_id} onValueChange={(v) => setForm({ ...form, oqituvchi_id: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="O'qituvchini tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {teachers.map((t) => (
                    <SelectItem key={t.id} value={t.id}>{t.ism_familiya}</SelectItem>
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

            <div className="flex flex-col gap-2">
              <Label>Dars kunlari</Label>
              <Input
                placeholder="Dushanba, Chorshanba, Juma"
                value={form.kunlar}
                onChange={(e) => setForm({ ...form, kunlar: e.target.value })}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label>Vaqt</Label>
              <Input
                placeholder="15:00 - 17:00"
                value={form.vaqt}
                onChange={(e) => setForm({ ...form, vaqt: e.target.value })}
              />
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
