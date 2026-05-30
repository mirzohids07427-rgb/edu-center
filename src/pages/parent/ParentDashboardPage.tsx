import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { supabase, type ExamResult, type LessonRecord, type Lesson } from "@/lib/supabase"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Trophy, GraduationCap, MessageSquare, BookOpen, CreditCard, CheckCircle, XCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface ChildInfo {
  id: string
  ism_familiya: string
}

interface ChildSubject {
  studentId: string
  guruh_nomi: string
  lessonName: string
}

interface ChildData {
  exams: ExamResult[]
  notes: (LessonRecord & { lesson?: { fan_nomi: string } })[]
  lessons: Lesson[]
  attendance: { id: string; sana: string; keldi_ketdi: boolean; tolov_status: boolean }[]
}

function getMedalIcon(rank: number) {
  if (rank === 1) return "🥇"
  if (rank === 2) return "🥈"
  if (rank === 3) return "🥉"
  return `${rank}`
}

function getScoreColor(foiz: number) {
  if (foiz >= 85) return "text-chart-2"
  if (foiz >= 60) return "text-chart-4"
  return "text-destructive"
}

export default function ParentDashboardPage() {
  const { user } = useAuth()
  const [children, setChildren] = useState<ChildInfo[]>([])
  const [childSubjects, setChildSubjects] = useState<Record<string, ChildSubject[]>>({})
  const [childrenData, setChildrenData] = useState<Record<string, ChildData>>({})
  const [selectedChildId, setSelectedChildId] = useState<string>("")
  const [selectedSubject, setSelectedSubject] = useState<string>("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return

      const { data: studentsData } = await supabase
        .from("students")
        .select("id, guruh_nomi, user:users!students_user_id_fkey(ism_familiya)")
        .eq("parent_id", user.id)

      const studentsList = (studentsData as unknown as { id: string; guruh_nomi: string; user: { ism_familiya: string } }[]) || []

      // Group by child name to get unique children
      const uniqueChildren: Record<string, ChildInfo> = {}
      const subjectsByChild: Record<string, ChildSubject[]> = {}

      for (const s of studentsList) {
        const childName = s.user?.ism_familiya || "Noma'lum"
        if (!uniqueChildren[childName]) {
          uniqueChildren[childName] = {
            id: childName,
            ism_familiya: childName,
          }
          subjectsByChild[childName] = []
        }

        const { data: lessonData } = await supabase
          .from("lessons")
          .select("fan_nomi")
          .eq("guruh_nomi", s.guruh_nomi)
          .limit(1)
        const lessonName = (lessonData as { fan_nomi: string }[])?.[0]?.fan_nomi || s.guruh_nomi

        subjectsByChild[childName].push({
          studentId: s.id,
          guruh_nomi: s.guruh_nomi,
          lessonName,
        })
      }

      const childList = Object.values(uniqueChildren)
      setChildren(childList)
      setChildSubjects(subjectsByChild)

      if (childList.length > 0 && !selectedChildId) {
        setSelectedChildId(childList[0].id)
      }

      // Fetch all child data
      const dataMap: Record<string, ChildData> = {}
      await Promise.all(studentsList.map(async (student) => {
        const [examRes, notesRes, lessonsRes, attRes] = await Promise.all([
          supabase.from("exam_results").select("*").eq("student_id", student.id).order("sana", { ascending: false }),
          supabase.from("lesson_records").select("id, lesson_id, student_id, sana, qayd, lesson:lessons(fan_nomi)").eq("student_id", student.id).order("sana", { ascending: false }).limit(20),
          supabase.from("lessons").select("id, fan_nomi, oqituvchi_id, guruh_nomi, kunlar, vaqt, oqituvchi:users!lessons_oqituvchi_id_fkey(ism_familiya)").eq("guruh_nomi", student.guruh_nomi),
          supabase.from("attendance_and_payments").select("id, sana, keldi_ketdi, tolov_status").eq("student_id", student.id).order("sana", { ascending: false }).limit(30),
        ])
        dataMap[student.id] = {
          exams: (examRes.data as ExamResult[]) || [],
          notes: (notesRes.data as unknown as (LessonRecord & { lesson?: { fan_nomi: string } })[]) || [],
          lessons: (lessonsRes.data as unknown as Lesson[]) || [],
          attendance: (attRes.data as { id: string; sana: string; keldi_ketdi: boolean; tolov_status: boolean }[]) || [],
        }
      }))
      setChildrenData(dataMap)
      setLoading(false)
    }
    fetchData()
  }, [user])

  useEffect(() => {
    if (selectedChildId && (childSubjects[selectedChildId] || []).length === 1 && !selectedSubject) {
      const subject = (childSubjects[selectedChildId] || [])[0]
      setSelectedSubject(subject.studentId)
    }
  }, [selectedChildId, childSubjects, selectedSubject])

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 gap-4">{[...Array(2)].map((_, i) => <Skeleton key={i} className="h-64" />)}</div>
      </div>
    )
  }

  if (children.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-muted-foreground">
          <GraduationCap className="size-12 opacity-30" />
          <p className="font-medium">Farzand ma'lumotlari topilmadi</p>
          <p className="text-sm text-center">Admin sizning farzandingizni tizimga kiritishi kerak</p>
        </CardContent>
      </Card>
    )
  }

  const selectedChild = children.find((c) => c.id === selectedChildId)
  const selectedSubjectData = selectedSubject ? childSubjects[selectedChildId]?.find((s) => s.studentId === selectedSubject) : null
  const data = selectedSubject ? childrenData[selectedSubject] : { exams: [], notes: [], lessons: [], attendance: [] }

  // Exam groups by test name
  const examGroups: Record<string, ExamResult[]> = {}
  data.exams.forEach((r) => {
    if (!examGroups[r.imtihon_nomi]) examGroups[r.imtihon_nomi] = []
    examGroups[r.imtihon_nomi].push(r)
  })

  const avgScore = data.exams.length ? Math.round(data.exams.reduce((s, e) => s + e.foiz, 0) / data.exams.length) : 0
  const bestRank = data.exams.length ? Math.min(...data.exams.map((e) => e.reyting_orindiq)) : null
  const totalDays = data.attendance.length
  const presentDays = data.attendance.filter((a) => a.keldi_ketdi).length
  const attRate = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="scroll-m-20 text-2xl font-bold tracking-tight flex items-center gap-2">
            <GraduationCap className="size-6 text-primary" />
            Farzandlarim
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{children.length} ta farzand</p>
        </div>

        {children.length > 1 && (
          <Select value={selectedChildId} onValueChange={(v) => {
            setSelectedChildId(v)
            setSelectedSubject("")
          }}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Farzandni tanlang" />
            </SelectTrigger>
            <SelectContent>
              {children.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.ism_familiya}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {selectedChild && (
        <>
          <Card>
            <CardContent className="py-4">
              <div className="flex items-center gap-3">
                <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <GraduationCap className="size-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{selectedChild.ism_familiya}</h3>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {(childSubjects[selectedChildId] || []).length} ta fan
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {(childSubjects[selectedChildId] || []).length > 1 && (
            <Select value={selectedSubject} onValueChange={setSelectedSubject}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Fan yoki fanni tanlang" />
              </SelectTrigger>
              <SelectContent>
                {(childSubjects[selectedChildId] || []).map((s) => (
                  <SelectItem key={s.studentId} value={s.studentId}>
                    {s.lessonName} ({s.guruh_nomi})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card>
              <CardContent className="pt-4 pb-4 text-center">
                <p className="text-xs text-muted-foreground">O'rtacha ball</p>
                <p className={cn("text-2xl font-bold", avgScore >= 85 ? "text-chart-2" : avgScore >= 60 ? "text-chart-4" : "text-destructive")}>{avgScore}%</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-4 text-center">
                <p className="text-xs text-muted-foreground">Eng yaxshi o'rin</p>
                <p className="text-2xl font-bold text-yellow-500">{bestRank !== null ? `${bestRank}-o'rin` : "—"}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-4 text-center">
                <p className="text-xs text-muted-foreground">Davomat</p>
                <p className="text-2xl font-bold text-chart-2">{attRate}%</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-4 text-center">
                <p className="text-xs text-muted-foreground">Darslar</p>
                <p className="text-2xl font-bold text-primary">{data.lessons.length}</p>
              </CardContent>
            </Card>
          </div>

          {selectedSubject && selectedSubjectData && (
            <Card>
              <CardContent className="py-4">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-lg bg-chart-2/10 flex items-center justify-center">
                    <BookOpen className="size-5 text-chart-2" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{selectedSubjectData.lessonName}</p>
                    <p className="text-xs text-muted-foreground">{selectedSubjectData.guruh_nomi}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Tabs defaultValue="lessons">
            <TabsList className="w-full">
              <TabsTrigger value="lessons" className="flex-1"><BookOpen className="size-3 mr-1" />Dars jadval</TabsTrigger>
              <TabsTrigger value="exams" className="flex-1"><Trophy className="size-3 mr-1" />Imtihonlar</TabsTrigger>
              <TabsTrigger value="tasks" className="flex-1"><MessageSquare className="size-3 mr-1" />Qaydlar</TabsTrigger>
              <TabsTrigger value="attendance" className="flex-1"><CreditCard className="size-3 mr-1" />Davomat</TabsTrigger>
            </TabsList>

            <TabsContent value="lessons" className="mt-4">
              {data.lessons.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Dars jadval yo'q</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {data.lessons.map((l) => (
                    <Card key={l.id}>
                      <CardContent className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                            <BookOpen className="size-5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm">{l.fan_nomi}</p>
                            <p className="text-xs text-muted-foreground">{l.kunlar} | {l.vaqt}</p>
                            <p className="text-xs text-muted-foreground">{l.oqituvchi?.ism_familiya || "—"}</p>
                          </div>
                          <Badge variant="secondary">{l.guruh_nomi}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="exams" className="mt-4">
              {data.exams.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Imtihon natijalari yo'q</p>
              ) : (
                Object.entries(examGroups).map(([examName, examResults]) => (
                  <Card key={examName} className="mb-4">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">{examName}</CardTitle>
                    </CardHeader>
                    <Separator />
                    <CardContent className="pt-3 flex flex-col gap-2">
                      {examResults.map((r) => (
                        <div key={r.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/40">
                          <div className="flex items-center gap-2">
                            <span className="text-sm">{r.reyting_orindiq <= 3 ? getMedalIcon(r.reyting_orindiq) : ""}</span>
                            <span className="font-medium text-xs">{r.reyting_orindiq}-o'rin</span>
                            <span className="text-xs text-muted-foreground">{r.sana}</span>
                          </div>
                          <span className={cn("font-bold text-xs", getScoreColor(r.foiz))}>
                            {r.ball}/{r.max_ball} ({Math.round(r.foiz)}%)
                          </span>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            <TabsContent value="tasks" className="mt-4">
              {data.notes.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Qaydlar yo'q</p>
              ) : (
                <Card>
                  <CardContent className="divide-y pt-0">
                    {data.notes.map((n) => (
                      <div key={n.id} className="py-3 flex flex-col gap-1">
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="outline" className="text-xs">{n.lesson?.fan_nomi || "Dars"}</Badge>
                          <span className="text-xs text-muted-foreground">{n.sana}</span>
                        </div>
                        <p className="text-sm">{n.qayd || "Qayd yo'q"}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="attendance" className="mt-4">
              {data.attendance.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Davomat yozuvlari yo'q</p>
              ) : (
                <Card>
                  <CardContent className="divide-y pt-0">
                    {data.attendance.map((a) => (
                      <div key={a.id} className="flex items-center justify-between py-3 gap-4">
                        <span className="text-sm font-medium">{a.sana}</span>
                        <div className="flex gap-2">
                          <Badge variant={a.keldi_ketdi ? "outline" : "secondary"} className={a.keldi_ketdi ? "text-chart-2 border-chart-2/30" : ""}>
                            {a.keldi_ketdi ? <><CheckCircle className="size-3 mr-1" />Keldi</> : <><XCircle className="size-3 mr-1" />Kelmadi</>}
                          </Badge>
                          <Badge variant={a.tolov_status ? "outline" : "secondary"} className={a.tolov_status ? "text-primary border-primary/30" : "text-muted-foreground"}>
                            <CreditCard className="size-3 mr-1" />{a.tolov_status ? "To'landi" : "To'lanmadi"}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  )
}
