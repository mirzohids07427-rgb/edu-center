import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { supabase, type LessonTask, type Lesson } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { ClipboardPenLine, Plus, RefreshCw, Trash2, Pencil, Calendar } from "lucide-react"

export default function TeacherTasksPage() {
  const { user } = useAuth()
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [tasks, setTasks] = useState<(LessonTask & { lesson?: Lesson })[]>([])
  const [loading, setLoading] = useState(true)
  const [openDialog, setOpenDialog] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  // Teacher's active groups
  const [teacherGroups, setTeacherGroups] = useState<string[]>([])
  const [filterGroup, setFilterGroup] = useState<string>("all")

  // Dialog: group -> lesson
  const [dialogGroup, setDialogGroup] = useState<string>("")
  const [dialogLessonId, setDialogLessonId] = useState<string>("")

  const [form, setForm] = useState({
    sarlavha: "",
    tavsif: "",
    muddat: "",
  })

  const filteredDialogLessons = dialogGroup
    ? lessons.filter((l) => l.guruh_nomi === dialogGroup)
    : []

  const fetchData = async () => {
    if (!user) return
    setLoading(true)
    const [lessonsRes, tasksRes] = await Promise.all([
      supabase.from("lessons").select("*").eq("oqituvchi_id", user.id).order("fan_nomi"),
      supabase.from("lesson_tasks").select("id, lesson_id, sarlavha, tavsif, muddat, lesson:lessons(id, fan_nomi, guruh_nomi)").order("muddat", { ascending: false }),
    ])
    const lessonList = (lessonsRes.data as Lesson[]) || []
    setLessons(lessonList)

    // Active groups
    const groupNames = [...new Set(lessonList.map((l) => l.guruh_nomi))]
    if (groupNames.length > 0) {
      const { data: activeGroups } = await supabase
        .from("groups").select("nomi").eq("faol", true).in("nomi", groupNames)
      setTeacherGroups((activeGroups || []).map((g: { nomi: string }) => g.nomi))
    }

    const teacherLessonIds = lessonList.map((l) => l.id)
    const allTasks = (tasksRes.data as unknown as (LessonTask & { lesson?: Lesson })[]) || []
    setTasks(allTasks.filter((t) => teacherLessonIds.includes(t.lesson_id)))
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [user])

  const filteredTasks = filterGroup === "all"
    ? tasks
    : tasks.filter((t) => t.lesson?.guruh_nomi === filterGroup)

  const openCreate = () => {
    setEditingId(null)
    setDialogGroup("")
    setDialogLessonId("")
    setForm({ sarlavha: "", tavsif: "", muddat: "" })
    setError("")
    setOpenDialog(true)
  }

  const openEdit = (task: LessonTask & { lesson?: Lesson }) => {
    setEditingId(task.id)
    setDialogGroup(task.lesson?.guruh_nomi || "")
    setDialogLessonId(task.lesson_id)
    setForm({ sarlavha: task.sarlavha, tavsif: task.tavsif, muddat: task.muddat || "" })
    setError("")
    setOpenDialog(true)
  }

  const handleSave = async () => {
    setError("")
    if (!dialogLessonId || !form.sarlavha) {
      setError("Guruh, fan va sarlavhani to'ldiring")
      return
    }
    setSaving(true)

    const payload = {
      lesson_id: dialogLessonId,
      sarlavha: form.sarlavha,
      tavsif: form.tavsif,
      muddat: form.muddat || null,
    }

    if (editingId) {
      const { error: err } = await supabase.from("lesson_tasks").update(payload).eq("id", editingId)
      setSaving(false)
      if (err) { setError(err.message); return }
    } else {
      const { error: err } = await supabase.from("lesson_tasks").insert(payload)
      setSaving(false)
      if (err) { setError(err.message); return }
    }

    setOpenDialog(false)
    fetchData()
  }

  const handleDelete = async (id: string) => {
    await supabase.from("lesson_tasks").delete().eq("id", id)
    fetchData()
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="scroll-m-20 text-2xl font-bold tracking-tight flex items-center gap-2">
            <ClipboardPenLine className="size-6 text-primary" />
            Vazifalar
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Guruh uchun vazifa va topshiriqlar yozing</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchData}>
            <RefreshCw className="size-4 mr-1.5" />Yangilash
          </Button>
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-4 mr-1.5" />Yangi vazifa
          </Button>
        </div>
      </div>

      {teacherGroups.length > 1 && (
        <Select value={filterGroup} onValueChange={setFilterGroup}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Guruh bo'yicha" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Barcha guruhlar</SelectItem>
            {teacherGroups.map((g) => (<SelectItem key={g} value={g}>{g}</SelectItem>))}
          </SelectContent>
        </Select>
      )}

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 flex flex-col gap-3">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
          ) : filteredTasks.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
              <ClipboardPenLine className="size-10 opacity-40" />
              <p>Hozircha vazifalar yo'q</p>
            </div>
          ) : (
            <div className="divide-y">
              {filteredTasks.map((task) => {
                const isOverdue = task.muddat && new Date(task.muddat) < new Date()
                return (
                  <div key={task.id} className="p-4 flex items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold">{task.sarlavha}</span>
                        {task.lesson && (
                          <Badge variant="outline">{task.lesson.fan_nomi} — {task.lesson.guruh_nomi}</Badge>
                        )}
                        {task.muddat && (
                          <Badge variant={isOverdue ? "destructive" : "secondary"} className="text-xs">
                            <Calendar className="size-3 mr-1" />{task.muddat}
                          </Badge>
                        )}
                      </div>
                      {task.tavsif && <p className="text-sm text-muted-foreground mt-1">{task.tavsif}</p>}
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <Button variant="ghost" size="icon-sm" onClick={() => openEdit(task)}>
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" className="text-muted-foreground hover:text-destructive" onClick={() => handleDelete(task.id)}>
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? "Vazifani tahrirlash" : "Yangi vazifa"}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}

            <div className="flex flex-col gap-2">
              <Label>Guruh</Label>
              <Select value={dialogGroup} onValueChange={(v) => {
                setDialogGroup(v)
                setDialogLessonId("")
              }}>
                <SelectTrigger><SelectValue placeholder="Guruhni tanlang" /></SelectTrigger>
                <SelectContent>
                  {teacherGroups.map((g) => (<SelectItem key={g} value={g}>{g}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label>Fan</Label>
              <Select value={dialogLessonId} onValueChange={setDialogLessonId} disabled={!dialogGroup}>
                <SelectTrigger><SelectValue placeholder="Fanni tanlang" /></SelectTrigger>
                <SelectContent>
                  {filteredDialogLessons.map((l) => (<SelectItem key={l.id} value={l.id}>{l.fan_nomi}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label>Sarlavha</Label>
              <Input placeholder="Uy vazifasi #5" value={form.sarlavha} onChange={(e) => setForm({ ...form, sarlavha: e.target.value })} />
            </div>

            <div className="flex flex-col gap-2">
              <Label>Tavsif</Label>
              <Textarea placeholder="Vazifa haqida batafsil..." value={form.tavsif} onChange={(e) => setForm({ ...form, tavsif: e.target.value })} />
            </div>

            <div className="flex flex-col gap-2">
              <Label>Topshirish muddati</Label>
              <Input type="date" value={form.muddat} onChange={(e) => setForm({ ...form, muddat: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenDialog(false)}>Bekor qilish</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? <Spinner className="mr-2" /> : null}Saqlash
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
