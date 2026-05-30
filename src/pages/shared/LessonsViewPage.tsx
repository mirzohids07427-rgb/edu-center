import { useEffect, useState } from "react"
import { supabase, type Lesson } from "@/lib/supabase"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { BookOpen, Clock, Calendar, User } from "lucide-react"
import { cn } from "@/lib/utils"

const colorPalette = [
  "bg-primary/10 text-primary border-primary/20",
  "bg-chart-2/10 text-chart-2 border-chart-2/20",
  "bg-chart-1/10 text-chart-1 border-chart-1/20",
  "bg-chart-4/10 text-chart-4 border-chart-4/20",
  "bg-chart-3/10 text-chart-3 border-chart-3/20",
]

interface LessonsViewProps {
  filterOqituvchiId?: string
  filterGuruhNomi?: string | string[]
  title: string
  subtitle: string
}

export default function LessonsViewPage({ filterOqituvchiId, filterGuruhNomi, title, subtitle }: LessonsViewProps) {
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      let query = supabase
        .from("lessons")
        .select("id, fan_nomi, oqituvchi_id, guruh_nomi, kunlar, vaqt, oqituvchi:users!lessons_oqituvchi_id_fkey(ism_familiya)")
        .order("fan_nomi")

      if (filterOqituvchiId) query = query.eq("oqituvchi_id", filterOqituvchiId)
      if (filterGuruhNomi) {
        if (Array.isArray(filterGuruhNomi)) {
          query = query.in("guruh_nomi", filterGuruhNomi)
        } else {
          query = query.eq("guruh_nomi", filterGuruhNomi)
        }
      }

      const { data } = await query
      setLessons((data as unknown as Lesson[]) || [])
      setLoading(false)
    }
    fetch()
  }, [filterOqituvchiId, filterGuruhNomi])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="scroll-m-20 text-2xl font-bold tracking-tight flex items-center gap-2">
          <BookOpen className="size-6 text-primary" />
          {title}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      ) : lessons.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
            <BookOpen className="size-12 opacity-30" />
            <p className="font-medium">Hozircha darslar yo'q</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {lessons.map((lesson, idx) => (
            <Card key={lesson.id} className={cn("border", colorPalette[idx % colorPalette.length].split(" ")[2])}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className={cn("size-10 rounded-lg flex items-center justify-center", colorPalette[idx % colorPalette.length].split(" ")[0])}>
                    <BookOpen className={cn("size-5", colorPalette[idx % colorPalette.length].split(" ")[1])} />
                  </div>
                  <Badge variant="secondary">{lesson.guruh_nomi}</Badge>
                </div>
                <CardTitle className="text-base mt-2">{lesson.fan_nomi}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="size-3.5 shrink-0" />
                  <span>{lesson.kunlar}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="size-3.5 shrink-0" />
                  <span>{lesson.vaqt}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1 pt-2 border-t">
                  <User className="size-3.5 shrink-0" />
                  <span>{lesson.oqituvchi?.ism_familiya || "—"}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
