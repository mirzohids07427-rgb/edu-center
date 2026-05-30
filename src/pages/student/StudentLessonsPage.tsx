import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { supabase, type Lesson, type LessonRecord } from "@/lib/supabase"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, Clock, Calendar, MessageSquare } from "lucide-react"
import { cn } from "@/lib/utils"

const colorPalette = [
  "bg-primary/10 text-primary border-primary/20",
  "bg-chart-2/10 text-chart-2 border-chart-2/20",
  "bg-chart-1/10 text-chart-1 border-chart-1/20",
  "bg-chart-4/10 text-chart-4 border-chart-4/20",
  "bg-chart-3/10 text-chart-3 border-chart-3/20",
]

interface GroupLessons {
  guruh_nomi: string
  studentId: string
  lessons: (Lesson & { records: LessonRecord[] })[]
}

export default function StudentLessonsPage() {
  const { user } = useAuth()
  const [groupLessons, setGroupLessons] = useState<GroupLessons[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      if (!user) return
      // Get ALL student records (may be in multiple groups)
      const { data: studentsData } = await supabase
        .from("students")
        .select("id, guruh_nomi")
        .eq("user_id", user.id)

      const studentsList = (studentsData as unknown as { id: string; guruh_nomi: string }[]) || []
      if (studentsList.length === 0) { setLoading(false); return }

      // For each student record, get lessons and records
      const results: GroupLessons[] = []
      for (const sd of studentsList) {
        const { data: lessonsData } = await supabase
          .from("lessons")
          .select("id, fan_nomi, oqituvchi_id, guruh_nomi, kunlar, vaqt, oqituvchi:users!lessons_oqituvchi_id_fkey(ism_familiya)")
          .eq("guruh_nomi", sd.guruh_nomi)

        const lessonsList = (lessonsData as unknown as Lesson[]) || []

        const { data: recordsData } = await supabase
          .from("lesson_records")
          .select("id, lesson_id, student_id, sana, qayd")
          .eq("student_id", sd.id)
          .order("sana", { ascending: false })

        const records = (recordsData as LessonRecord[]) || []
        const combined = lessonsList.map((l) => ({
          ...l,
          records: records.filter((r) => r.lesson_id === l.id),
        }))

        results.push({ guruh_nomi: sd.guruh_nomi, studentId: sd.id, lessons: combined })
      }

      setGroupLessons(results)
      setLoading(false)
    }
    fetch()
  }, [user])

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (<Skeleton key={i} className="h-40 rounded-xl" />))}
        </div>
      </div>
    )
  }

  if (groupLessons.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
          <BookOpen className="size-12 opacity-30" />
          <p className="font-medium">Hozircha darslar yo'q</p>
        </CardContent>
      </Card>
    )
  }

  // Single group - show directly
  if (groupLessons.length === 1) {
    return <GroupLessonCards group={groupLessons[0]} />
  }

  // Multiple groups - tabs
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="scroll-m-20 text-2xl font-bold tracking-tight flex items-center gap-2">
          <BookOpen className="size-6 text-primary" />
          Dars jadvali
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Darslar va o'qituvchi qaydlari</p>
      </div>

      <Tabs defaultValue={groupLessons[0].guruh_nomi}>
        <TabsList>
          {groupLessons.map((g) => (
            <TabsTrigger key={g.guruh_nomi} value={g.guruh_nomi}>{g.guruh_nomi}</TabsTrigger>
          ))}
        </TabsList>
        {groupLessons.map((g) => (
          <TabsContent key={g.guruh_nomi} value={g.guruh_nomi} className="mt-4">
            <GroupLessonCards group={g} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}

function GroupLessonCards({ group }: { group: GroupLessons }) {
  const allRecords = group.lessons.flatMap((l) => l.records)

  if (group.lessons.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
          <BookOpen className="size-12 opacity-30" />
          <p className="font-medium">Bu guruhda darslar yo'q</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="font-semibold text-lg">Dars jadvali</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {group.lessons.map((lesson, idx) => (
            <Card key={lesson.id} className={cn("border", colorPalette[idx % colorPalette.length].split(" ")[2])}>
              <div className="p-4 flex flex-col gap-3">
                <div className="flex items-start justify-between">
                  <div className={cn("size-10 rounded-lg flex items-center justify-center", colorPalette[idx % colorPalette.length].split(" ")[0])}>
                    <BookOpen className={cn("size-5", colorPalette[idx % colorPalette.length].split(" ")[1])} />
                  </div>
                  <Badge variant="secondary">{lesson.guruh_nomi}</Badge>
                </div>
                <h3 className="font-semibold text-base">{lesson.fan_nomi}</h3>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="size-3.5 shrink-0" /><span>{lesson.kunlar}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="size-3.5 shrink-0" /><span>{lesson.vaqt}</span>
                </div>
                <div className="mt-1 pt-2 border-t">
                  <p className="text-xs text-muted-foreground">O'qituvchi</p>
                  <p className="text-sm font-medium">{lesson.oqituvchi?.ism_familiya || "—"}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {allRecords.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="font-semibold text-lg flex items-center gap-2">
            <MessageSquare className="size-5" />O'qituvchi qaydlari
          </h2>
          <Card>
            <CardContent className="divide-y pt-0">
              {allRecords.map((rec) => (
                <div key={rec.id} className="py-3 flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-muted-foreground font-medium">{rec.sana}</span>
                  </div>
                  <p className="text-sm">{rec.qayd}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
