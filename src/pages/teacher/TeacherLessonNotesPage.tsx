import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Separator } from "@/components/ui/separator"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { MessageSquare, Save, CheckCircle, RefreshCw, Trash2 } from "lucide-react"

interface StudentInfo {
  id: string
  ism_familiya: string
}

interface LessonOption {
  id: string
  fan_nomi: string
  guruh_nomi: string
}

export default function TeacherLessonNotesPage() {
  const { user } = useAuth()
  const [lessons, setLessons] = useState<LessonOption[]>([])
  const [selectedLesson, setSelectedLesson] = useState<string>("")
  const [students, setStudents] = useState<StudentInfo[]>([])
  const [records, setRecords] = useState<Record<string, string>>({})
  const [existingRecordIds, setExistingRecordIds] = useState<Record<string, string>>({})
  const [sana, setSana] = useState(new Date().toISOString().split("T")[0])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedMsg, setSavedMsg] = useState("")

  // Teacher's active groups derived from lessons
  const [teacherGroups, setTeacherGroups] = useState<string[]>([])

  // Filter lessons by selected group
  const [selectedGroup, setSelectedGroup] = useState<string>("")

  const filteredLessons = selectedGroup
    ? lessons.filter((l) => l.guruh_nomi === selectedGroup)
    : []

  const fetchLessons = async () => {
    if (!user) return
    const { data } = await supabase
      .from("lessons")
      .select("id, fan_nomi, guruh_nomi")
      .eq("oqituvchi_id", user.id)
      .order("fan_nomi")
    const lessonList = (data as LessonOption[]) || []
    setLessons(lessonList)

    // Get active groups
    const groupNames = [...new Set(lessonList.map((l) => l.guruh_nomi))]
    if (groupNames.length > 0) {
      const { data: activeGroups } = await supabase
        .from("groups").select("nomi").eq("faol", true).in("nomi", groupNames)
      setTeacherGroups((activeGroups || []).map((g: { nomi: string }) => g.nomi))
    } else {
      setTeacherGroups([])
    }
    setLoading(false)
  }

  useEffect(() => { fetchLessons() }, [user])

  const fetchStudentsAndRecords = async (lessonId: string) => {
    if (!lessonId) return
    setLoading(true)

    const lesson = lessons.find((l) => l.id === lessonId)
    if (!lesson) { setLoading(false); return }

    const { data: studentsData } = await supabase
      .from("students")
      .select("id, user:users!students_user_id_fkey(ism_familiya)")
      .eq("guruh_nomi", lesson.guruh_nomi)

    const studentList: StudentInfo[] = ((studentsData as unknown as { id: string; user: { ism_familiya: string } }[]) || []).map(
      (s) => ({ id: s.id, ism_familiya: s.user?.ism_familiya || "Noma'lum" })
    )
    setStudents(studentList)

    const { data: recordsData } = await supabase
      .from("lesson_records")
      .select("id, student_id, qayd")
      .eq("lesson_id", lessonId)
      .eq("sana", sana)

    const recordMap: Record<string, string> = {}
    const idMap: Record<string, string> = {}
    ;(recordsData || []).forEach((r: { id: string; student_id: string; qayd: string }) => {
      recordMap[r.student_id] = r.qayd
      idMap[r.student_id] = r.id
    })
    setExistingRecordIds(idMap)

    studentList.forEach((s) => {
      if (!recordMap[s.id]) recordMap[s.id] = ""
    })
    setRecords({ ...recordMap })
    setLoading(false)
  }

  useEffect(() => {
    if (selectedLesson) fetchStudentsAndRecords(selectedLesson)
  }, [selectedLesson, sana])

  // When group changes, auto-select first lesson
  useEffect(() => {
    if (selectedGroup && filteredLessons.length > 0) {
      setSelectedLesson(filteredLessons[0].id)
    } else {
      setSelectedLesson("")
      setStudents([])
      setRecords({})
      setExistingRecordIds({})
    }
  }, [selectedGroup])

  const handleSave = async () => {
    if (!selectedLesson) return
    setSaving(true)
    setSavedMsg("")

    const upserts = Object.entries(records).map(([studentId, qayd]) => {
      const existingId = existingRecordIds[studentId]
      if (existingId) {
        return supabase.from("lesson_records").update({ qayd }).eq("id", existingId)
      } else {
        return supabase.from("lesson_records").insert({
          lesson_id: selectedLesson,
          student_id: studentId,
          sana,
          qayd,
        })
      }
    })

    await Promise.all(upserts)
    setSaving(false)
    setSavedMsg("Qaydlar saqlandi!")
    setTimeout(() => setSavedMsg(""), 3000)
    fetchStudentsAndRecords(selectedLesson)
  }

  const handleDeleteRecord = async (studentId: string) => {
    const existingId = existingRecordIds[studentId]
    if (!existingId) return
    await supabase.from("lesson_records").delete().eq("id", existingId)
    setRecords({ ...records, [studentId]: "" })
    const newIds = { ...existingRecordIds }
    delete newIds[studentId]
    setExistingRecordIds(newIds)
  }

  const currentLesson = lessons.find((l) => l.id === selectedLesson)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="scroll-m-20 text-2xl font-bold tracking-tight flex items-center gap-2">
            <MessageSquare className="size-6 text-primary" />
            Dars qaydlari
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Guruhni tanlang va o'quvchilar uchun qayd yozing
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchLessons}>
          <RefreshCw className="size-4 mr-1.5" />
          Yangilash
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="flex flex-col gap-2">
          <Label>Guruh</Label>
          <Select value={selectedGroup} onValueChange={setSelectedGroup}>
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
          <Label>Dars</Label>
          <Select value={selectedLesson} onValueChange={setSelectedLesson} disabled={!selectedGroup}>
            <SelectTrigger>
              <SelectValue placeholder="Darsni tanlang" />
            </SelectTrigger>
            <SelectContent>
              {filteredLessons.map((l) => (
                <SelectItem key={l.id} value={l.id}>{l.fan_nomi}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <Label>Sana</Label>
          <Input type="date" value={sana} onChange={(e) => setSana(e.target.value)} />
        </div>

        <div className="flex items-end">
          <Button onClick={handleSave} disabled={!selectedLesson || saving || students.length === 0} className="w-full">
            {saving ? <Spinner className="mr-2" /> : <Save className="size-4 mr-1.5" />}
            {saving ? "Saqlanmoqda..." : "Saqlash"}
          </Button>
        </div>
      </div>

      {savedMsg && (
        <Alert className="border-chart-2/30 bg-chart-2/5">
          <CheckCircle className="size-4 text-chart-2" />
          <AlertDescription className="text-chart-2">{savedMsg}</AlertDescription>
        </Alert>
      )}

      {!selectedGroup ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
            <MessageSquare className="size-10 opacity-40" />
            <p>Guruhni tanlang va qaydlarni yozishni boshlang</p>
          </CardContent>
        </Card>
      ) : loading ? (
        <div className="flex flex-col gap-3">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
        </div>
      ) : students.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
            <p>Bu guruhda hali o'quvchilar yo'q</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              {currentLesson ? (
                <>
                  <Badge variant="outline">{currentLesson.fan_nomi}</Badge>
                  <span className="text-muted-foreground">—</span>
                  <Badge variant="secondary">{currentLesson.guruh_nomi}</Badge>
                </>
              ) : (
                <Badge variant="secondary">{selectedGroup}</Badge>
              )}
              <Badge variant="outline" className="ml-1">{students.length} ta o'quvchi</Badge>
            </CardTitle>
          </CardHeader>
          <Separator />
          <CardContent className="pt-4 divide-y">
            {students.map((student) => (
              <div key={student.id} className="py-4 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="size-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-semibold shrink-0">
                      {student.ism_familiya.slice(0, 1)}
                    </div>
                    <span className="font-medium text-sm">{student.ism_familiya}</span>
                    {records[student.id] && (
                      <Badge variant="outline" className="text-chart-2 border-chart-2/30 text-xs">
                        Qayd bor
                      </Badge>
                    )}
                  </div>
                  {existingRecordIds[student.id] && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground hover:text-destructive shrink-0"
                      onClick={() => handleDeleteRecord(student.id)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  )}
                </div>
                <Textarea
                  placeholder="O'quvchi haqida qayd yozing..."
                  value={records[student.id] || ""}
                  onChange={(e) => setRecords({ ...records, [student.id]: e.target.value })}
                  className="min-h-16 text-sm"
                />
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
