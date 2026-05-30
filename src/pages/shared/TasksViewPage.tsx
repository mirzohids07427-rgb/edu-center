import { useEffect, useState } from "react"
import { supabase, type LessonTask, type Lesson } from "@/lib/supabase"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ClipboardPenLine, Calendar, BookOpen } from "lucide-react"

interface TasksViewProps {
  guruhNomi?: string | string[]
  title: string
  subtitle: string
}

export default function TasksViewPage({ guruhNomi, title, subtitle }: TasksViewProps) {
  const [tasks, setTasks] = useState<(LessonTask & { lesson?: Lesson })[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      if (!guruhNomi || (Array.isArray(guruhNomi) && guruhNomi.length === 0)) { setLoading(false); return }

      // Get lessons for these group(s)
      let lessonsRes
      if (Array.isArray(guruhNomi)) {
        lessonsRes = await supabase.from("lessons").select("id, fan_nomi, guruh_nomi").in("guruh_nomi", guruhNomi)
      } else {
        lessonsRes = await supabase.from("lessons").select("id, fan_nomi, guruh_nomi").eq("guruh_nomi", guruhNomi)
      }
      const lessonsData = lessonsRes.data

      const lessons = (lessonsData as Lesson[]) || []
      const lessonIds = lessons.map((l) => l.id)

      if (lessonIds.length === 0) { setTasks([]); setLoading(false); return }

      // Get tasks for these lessons
      const { data: tasksData } = await supabase
        .from("lesson_tasks")
        .select("id, lesson_id, sarlavha, tavsif, muddat, lesson:lessons(id, fan_nomi, guruh_nomi)")
        .in("lesson_id", lessonIds)
        .order("muddat", { ascending: false })

      setTasks((tasksData as unknown as (LessonTask & { lesson?: Lesson })[]) || [])
      setLoading(false)
    }
    fetch()
  }, [guruhNomi])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="scroll-m-20 text-2xl font-bold tracking-tight flex items-center gap-2">
          <ClipboardPenLine className="size-6 text-primary" />
          {title}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
        </div>
      ) : tasks.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
            <ClipboardPenLine className="size-12 opacity-30" />
            <p className="font-medium">Hozircha vazifalar yo'q</p>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {tasks.map((task) => {
            const isOverdue = task.muddat && new Date(task.muddat) < new Date()
            return (
              <Card key={task.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold">{task.sarlavha}</span>
                        {task.lesson && (
                          <Badge variant="outline" className="text-xs">
                            <BookOpen className="size-3 mr-1" />
                            {task.lesson.fan_nomi}
                          </Badge>
                        )}
                        {task.muddat && (
                          <Badge variant={isOverdue ? "destructive" : "secondary"} className="text-xs">
                            <Calendar className="size-3 mr-1" />
                            {task.muddat}
                          </Badge>
                        )}
                      </div>
                      {task.tavsif && (
                        <p className="text-sm text-muted-foreground mt-2">{task.tavsif}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
