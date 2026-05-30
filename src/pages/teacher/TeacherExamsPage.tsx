import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { supabase } from "@/lib/supabase"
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
import { Trophy, Plus, RefreshCw, Medal, Trash2, Pencil } from "lucide-react"

interface ExamRow {
  id: string
  imtihon_nomi: string
  sana: string
  ball: number
  max_ball: number
  foiz: number
  reyting_orindiq: number
  student_id: string
  guruh_nomi: string
  student: { user: { ism_familiya: string } }
}

interface StudentOption {
  id: string
  ism_familiya: string
}

function getRankBadge(rank: number) {
  if (rank === 1) return <span className="text-lg">🥇</span>
  if (rank === 2) return <span className="text-lg">🥈</span>
  if (rank === 3) return <span className="text-lg">🥉</span>
  return <Badge variant="outline" className="text-xs">{rank}-o'rin</Badge>
}

function getScoreColor(foiz: number) {
  if (foiz >= 85) return "text-chart-2"
  if (foiz >= 60) return "text-chart-4"
  return "text-destructive"
}

export default function TeacherExamsPage() {
  const { user } = useAuth()
  const [results, setResults] = useState<ExamRow[]>([])
  const [loading, setLoading] = useState(true)
  const [openDialog, setOpenDialog] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [filterGroup, setFilterGroup] = useState<string>("all")
  const [filterExam, setFilterExam] = useState<string>("all")

  // Teacher's groups
  const [teacherGroups, setTeacherGroups] = useState<string[]>([])
  const [groupStudents, setGroupStudents] = useState<StudentOption[]>([])
  const [tests, setTests] = useState<string[]>([])

  // Form
  const [dialogGroup, setDialogGroup] = useState<string>("")
  const [form, setForm] = useState({
    student_id: "",
    imtihon_nomi: "",
    sana: new Date().toISOString().split("T")[0],
    ball: "",
    max_ball: "100",
  })

  const fetchGroups = async () => {
    if (!user) return
    const { data: lessonsData } = await supabase
      .from("lessons")
      .select("guruh_nomi, fan_nomi")
      .eq("oqituvchi_id", user.id)

    const groups = [...new Set((lessonsData || []).map((l: { guruh_nomi: string }) => l.guruh_nomi))]

    if (groups.length > 0) {
      const { data: activeGroups } = await supabase
        .from("groups")
        .select("nomi")
        .eq("faol", true)
        .in("nomi", groups)
      setTeacherGroups((activeGroups || []).map((g: { nomi: string }) => g.nomi))
    } else {
      setTeacherGroups([])
    }
  }

  const fetchData = async () => {
    setLoading(true)
    await fetchGroups()

    // Get teacher's lessons to find their students
    const { data: lessonsData } = await supabase
      .from("lessons")
      .select("guruh_nomi")
      .eq("oqituvchi_id", user?.id)

    const teacherGroupsList = [...new Set((lessonsData || []).map((l: { guruh_nomi: string }) => l.guruh_nomi))]

    let studentsQuery = supabase
      .from("students")
      .select("id, guruh_nomi, user:users!students_user_id_fkey(ism_familiya)")

    if (teacherGroupsList.length > 0) {
      studentsQuery = studentsQuery.in("guruh_nomi", teacherGroupsList)
    }

    const { data: studentsData } = await studentsQuery

    const studentIds = (studentsData || []).map((s: { id: string }) => s.id)

    if (studentIds.length === 0) {
      setResults([])
      setTests([])
      setLoading(false)
      return
    }

    const { data: resultsData } = await supabase
      .from("exam_results")
      .select(`id, imtihon_nomi, sana, ball, max_ball, foiz, reyting_orindiq, student_id,
        student:students(guruh_nomi, user:users!students_user_id_fkey(ism_familiya))`)
      .in("student_id", studentIds)
      .order("sana", { ascending: false })
      .order("reyting_orindiq")

    const mappedResults: ExamRow[] = ((resultsData || []) as unknown as {
      id: string; imtihon_nomi: string; sana: string; ball: number; max_ball: number;
      foiz: number; reyting_orindiq: number; student_id: string;
      student: { guruh_nomi: string; user: { ism_familiya: string } }
    }[]).map((r) => ({
      ...r,
      guruh_nomi: r.student?.guruh_nomi || "",
    }))

    setResults(mappedResults)
    setTests([...new Set(mappedResults.map((r) => r.imtihon_nomi))])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [user])

  const recalculateRankings = async (examName: string) => {
    const { data: examData } = await supabase
      .from("exam_results")
      .select("id, ball")
      .eq("imtihon_nomi", examName)
      .order("ball", { ascending: false })

    if (!examData) return
    for (let i = 0; i < examData.length; i++) {
      await supabase.from("exam_results").update({ reyting_orindiq: i + 1 }).eq("id", examData[i].id)
    }
  }

  // When dialog group changes, load that group's students
  useEffect(() => {
    if (!dialogGroup) { setGroupStudents([]); return }
    supabase
      .from("students")
      .select("id, user:users!students_user_id_fkey(ism_familiya)")
      .eq("guruh_nomi", dialogGroup)
      .then(({ data }) => {
        setGroupStudents(
          ((data || []) as unknown as { id: string; user: { ism_familiya: string } }[]).map((s) => ({
            id: s.id,
            ism_familiya: s.user?.ism_familiya || "Noma'lum",
          }))
        )
      })
  }, [dialogGroup])

  const filtered = results.filter((r) => {
    if (filterGroup !== "all" && r.guruh_nomi !== filterGroup) return false
    if (filterExam !== "all" && r.imtihon_nomi !== filterExam) return false
    return true
  })

  const openCreate = () => {
    setEditingId(null)
    setDialogGroup("")
    setForm({ student_id: "", imtihon_nomi: "", sana: new Date().toISOString().split("T")[0], ball: "", max_ball: "100" })
    setError("")
    setOpenDialog(true)
  }

  const openEdit = (r: ExamRow) => {
    setEditingId(r.id)
    setDialogGroup(r.guruh_nomi)
    setForm({
      student_id: r.student_id,
      imtihon_nomi: r.imtihon_nomi,
      sana: r.sana,
      ball: String(r.ball),
      max_ball: String(r.max_ball),
    })
    setError("")
    setOpenDialog(true)
  }

  const handleSave = async () => {
    setError("")
    if (!form.student_id || !form.imtihon_nomi || !form.ball) {
      setError("Guruh, o'quvchi, test nomi va ballni to'ldiring")
      return
    }
    setSaving(true)

    if (editingId) {
      const { error: err } = await supabase.from("exam_results").update({
        student_id: form.student_id,
        imtihon_nomi: form.imtihon_nomi,
        sana: form.sana,
        ball: parseInt(form.ball),
        max_ball: parseInt(form.max_ball),
        reyting_orindiq: 0,
      }).eq("id", editingId)
      setSaving(false)
      if (err) { setError(err.message); return }
      await recalculateRankings(form.imtihon_nomi)
    } else {
      const { error: err } = await supabase.from("exam_results").insert({
        student_id: form.student_id,
        imtihon_nomi: form.imtihon_nomi,
        sana: form.sana,
        ball: parseInt(form.ball),
        max_ball: parseInt(form.max_ball),
        reyting_orindiq: 0,
      })
      setSaving(false)
      if (err) { setError(err.message); return }
      await recalculateRankings(form.imtihon_nomi)
    }

    setOpenDialog(false)
    fetchData()
  }

  const handleDelete = async (id: string) => {
    const result = results.find((r) => r.id === id)
    await supabase.from("exam_results").delete().eq("id", id)
    if (result) await recalculateRankings(result.imtihon_nomi)
    fetchData()
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="scroll-m-20 text-2xl font-bold tracking-tight flex items-center gap-2">
            <Trophy className="size-6 text-primary" />
            Imtihon natijalari
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Test natijalarini kiritish va boshqarish
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchData}>
            <RefreshCw className="size-4 mr-1.5" />
            Yangilash
          </Button>
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-4 mr-1.5" />
            Natija kiritish
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        {teacherGroups.length > 1 && (
          <Select value={filterGroup} onValueChange={setFilterGroup}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Guruh" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Barcha guruhlar</SelectItem>
              {teacherGroups.map((g) => (
                <SelectItem key={g} value={g}>{g}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        {tests.length > 1 && (
          <Select value={filterExam} onValueChange={setFilterExam}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Test" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Barcha testlar</SelectItem>
              {tests.map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 flex flex-col gap-3">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>O'rin</TableHead>
                    <TableHead>O'quvchi</TableHead>
                    <TableHead>Guruh</TableHead>
                    <TableHead>Test</TableHead>
                    <TableHead>Sana</TableHead>
                    <TableHead>Ball</TableHead>
                    <TableHead>Foiz</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                        <div className="flex flex-col items-center gap-2">
                          <Medal className="size-8 opacity-30" />
                          <span>Hozircha natijalar yo'q</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filtered.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell>{getRankBadge(r.reyting_orindiq)}</TableCell>
                        <TableCell className="font-medium">
                          {(r.student as unknown as { user: { ism_familiya: string } })?.user?.ism_familiya || "—"}
                        </TableCell>
                        <TableCell><Badge variant="secondary">{r.guruh_nomi}</Badge></TableCell>
                        <TableCell><Badge variant="outline">{r.imtihon_nomi}</Badge></TableCell>
                        <TableCell className="text-muted-foreground text-sm">{r.sana}</TableCell>
                        <TableCell className="font-semibold">{r.ball}/{r.max_ball}</TableCell>
                        <TableCell>
                          <span className={`font-semibold text-sm ${getScoreColor(r.foiz)}`}>{Math.round(r.foiz)}%</span>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon-sm" onClick={() => openEdit(r)}>
                              <Pencil className="size-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon-sm" className="text-muted-foreground hover:text-destructive" onClick={() => handleDelete(r.id)}>
                              <Trash2 className="size-3.5" />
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
            <DialogTitle>{editingId ? "Natijani tahrirlash" : "Imtihon natijasini kiritish"}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}

            <div className="flex flex-col gap-2">
              <Label>Guruh</Label>
              <Select value={dialogGroup} onValueChange={(v) => {
                setDialogGroup(v)
                setForm({ ...form, student_id: "" })
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Guruhni tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {teacherGroups.map((g) => (
                    <SelectItem key={g} value={g}>{g}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label>O'quvchi</Label>
              <Select value={form.student_id} onValueChange={(v) => setForm({ ...form, student_id: v })} disabled={!dialogGroup}>
                <SelectTrigger>
                  <SelectValue placeholder="O'quvchini tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {groupStudents.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.ism_familiya}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label>Test nomi</Label>
              <Input placeholder="Matematika test #1" value={form.imtihon_nomi} onChange={(e) => setForm({ ...form, imtihon_nomi: e.target.value })} />
              {tests.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1">
                  {tests.map((t) => (
                    <button key={t} className="text-xs px-2 py-0.5 rounded bg-muted hover:bg-muted/80" onClick={() => setForm({ ...form, imtihon_nomi: t })}>
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label>Sana</Label>
              <Input type="date" value={form.sana} onChange={(e) => setForm({ ...form, sana: e.target.value })} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-2">
                <Label>Ball</Label>
                <Input type="number" placeholder="85" value={form.ball} onChange={(e) => setForm({ ...form, ball: e.target.value })} />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Maksimal ball</Label>
                <Input type="number" placeholder="100" value={form.max_ball} onChange={(e) => setForm({ ...form, max_ball: e.target.value })} />
              </div>
            </div>

            <p className="text-xs text-muted-foreground">Reyting ballar asosida avtomatik hisoblanadi</p>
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
