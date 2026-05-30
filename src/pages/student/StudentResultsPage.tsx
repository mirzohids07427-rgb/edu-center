import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { supabase, type ExamResult } from "@/lib/supabase"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Trophy, Medal, Star, TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"

function getMedalIcon(rank: number) {
  if (rank === 1) return { icon: "🥇", color: "from-yellow-400/20 to-yellow-500/10", border: "border-yellow-500/30", text: "text-yellow-600 dark:text-yellow-400" }
  if (rank === 2) return { icon: "🥈", color: "from-slate-300/20 to-slate-400/10", border: "border-slate-400/30", text: "text-slate-500" }
  if (rank === 3) return { icon: "🥉", color: "from-orange-400/20 to-orange-500/10", border: "border-orange-500/30", text: "text-orange-600 dark:text-orange-400" }
  return { icon: `${rank}`, color: "from-muted/30 to-muted/10", border: "border-border", text: "text-muted-foreground" }
}

function getScoreInfo(foiz: number) {
  if (foiz >= 90) return { label: "A'lo", color: "text-chart-2", bg: "bg-chart-2/10" }
  if (foiz >= 70) return { label: "Yaxshi", color: "text-chart-4", bg: "bg-chart-4/10" }
  if (foiz >= 50) return { label: "Qoniqarli", color: "text-chart-1", bg: "bg-chart-1/10" }
  return { label: "Qoniqarsiz", color: "text-destructive", bg: "bg-destructive/10" }
}

interface GroupResults {
  guruh_nomi: string
  lessonName: string
  results: ExamResult[]
}

export default function StudentResultsPage() {
  const { user } = useAuth()
  const [groupResults, setGroupResults] = useState<GroupResults[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchResults = async () => {
      if (!user) return
      const { data: studentsData } = await supabase
        .from("students")
        .select("id, guruh_nomi")
        .eq("user_id", user.id)

      const studentsList = (studentsData as unknown as { id: string; guruh_nomi: string }[]) || []
      if (studentsList.length === 0) { setLoading(false); return }

      const results: GroupResults[] = []
      for (const sd of studentsList) {
        const { data: resultsData } = await supabase
          .from("exam_results")
          .select("*")
          .eq("student_id", sd.id)
          .order("sana", { ascending: false })

        const examResults = (resultsData as ExamResult[]) || []

        // Get lesson name for this group
        const { data: lessonData } = await supabase
          .from("lessons")
          .select("fan_nomi")
          .eq("guruh_nomi", sd.guruh_nomi)
          .limit(1)

        const lessonName = (lessonData as { fan_nomi: string }[])?.[0]?.fan_nomi || sd.guruh_nomi

        results.push({ guruh_nomi: sd.guruh_nomi, lessonName, results: examResults })
      }

      setGroupResults(results)
      setLoading(false)
    }
    fetchResults()
  }, [user])

  const allResults = groupResults.flatMap((g) => g.results)
  const avgScore = allResults.length ? Math.round(allResults.reduce((s, r) => s + r.foiz, 0) / allResults.length) : 0
  const bestRank = allResults.length ? Math.min(...allResults.map((r) => r.reyting_orindiq)) : null

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
      </div>
    )
  }

  if (allResults.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="scroll-m-20 text-2xl font-bold tracking-tight flex items-center gap-2">
            <Trophy className="size-6 text-primary" />Imtihonlar va Reyting
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Test natijalari va reyting</p>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-muted-foreground">
            <Trophy className="size-12 opacity-30" />
            <p className="font-medium">Hozircha natijalar yo'q</p>
            <p className="text-sm text-center">O'qituvchi test natijalarini kiritgandan so'ng bu yerda ko'rinadi</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="scroll-m-20 text-2xl font-bold tracking-tight flex items-center gap-2">
          <Trophy className="size-6 text-primary" />Imtihonlar va Reyting
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Test natijalari va reyting</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <CardContent className="pt-5 pb-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Jami testlar</p>
                <p className="text-3xl font-bold mt-1">{allResults.length}</p>
              </div>
              <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Medal className="size-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-chart-2/5 to-chart-2/10 border-chart-2/20">
          <CardContent className="pt-5 pb-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">O'rtacha ball</p>
                <p className="text-3xl font-bold mt-1 text-chart-2">{avgScore}%</p>
              </div>
              <div className="size-10 rounded-full bg-chart-2/10 flex items-center justify-center">
                <TrendingUp className="size-5 text-chart-2" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-400/5 to-yellow-500/10 border-yellow-500/20">
          <CardContent className="pt-5 pb-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Eng yaxshi o'rin</p>
                <p className="text-3xl font-bold mt-1 text-yellow-600 dark:text-yellow-400">
                  {bestRank !== null ? `${bestRank}-o'rin` : "—"}
                </p>
              </div>
              <div className="size-10 rounded-full bg-yellow-400/10 flex items-center justify-center">
                <Star className="size-5 text-yellow-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Single group - show directly, multiple - tabs */}
      {groupResults.length === 1 ? (
        <ExamSection group={groupResults[0]} />
      ) : (
        <Tabs defaultValue={groupResults[0]?.guruh_nomi}>
          <TabsList>
            {groupResults.map((g) => (
              <TabsTrigger key={g.guruh_nomi} value={g.guruh_nomi}>{g.lessonName}</TabsTrigger>
            ))}
          </TabsList>
          {groupResults.map((g) => (
            <TabsContent key={g.guruh_nomi} value={g.guruh_nomi} className="mt-4">
              <ExamSection group={g} />
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  )
}

function ExamSection({ group }: { group: GroupResults }) {
  const examGroups: Record<string, ExamResult[]> = {}
  group.results.forEach((r) => {
    if (!examGroups[r.imtihon_nomi]) examGroups[r.imtihon_nomi] = []
    examGroups[r.imtihon_nomi].push(r)
  })

  if (group.results.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-muted-foreground">
          <Trophy className="size-12 opacity-30" />
          <p className="font-medium">{group.lessonName} bo'yicha natijalar yo'q</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <Badge variant="secondary" className="w-fit">{group.guruh_nomi} — {group.lessonName}</Badge>
      {Object.entries(examGroups).map(([examName, examResults]) => (
        <Card key={examName}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <CardTitle className="text-base">{examName}</CardTitle>
              <Badge variant="secondary">{examResults.length} ta natija</Badge>
            </div>
          </CardHeader>
          <Separator />
          <CardContent className="pt-4 flex flex-col gap-4">
            {examResults.sort((a, b) => a.reyting_orindiq - b.reyting_orindiq).map((result) => {
              const medal = getMedalIcon(result.reyting_orindiq)
              const score = getScoreInfo(result.foiz)
              return (
                <div key={result.id} className={cn("flex flex-col gap-3 p-4 rounded-xl bg-gradient-to-r border", medal.color, medal.border)}>
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-3">
                      <div className={cn("size-10 rounded-full flex items-center justify-center text-xl font-bold shrink-0", result.reyting_orindiq > 3 && "bg-muted text-muted-foreground text-sm")}>
                        {result.reyting_orindiq <= 3 ? medal.icon : result.reyting_orindiq}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm">{result.reyting_orindiq}-o'rin</span>
                          <Badge className={cn("text-xs", score.bg, score.color, "border-0")}>{score.label}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{result.sana}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={cn("text-xl font-bold", score.color)}>{result.ball}/{result.max_ball}</p>
                      <p className="text-xs text-muted-foreground">{Math.round(result.foiz)}%</p>
                    </div>
                  </div>
                  <Progress value={result.foiz} className="h-1.5" />
                </div>
              )
            })}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
