import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { supabase, type AttendancePayment } from "@/lib/supabase"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CreditCard, Calendar, CheckCircle, XCircle, TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"

interface GroupAttendance {
  guruh_nomi: string
  studentId: string
  records: AttendancePayment[]
}

export default function StudentAttendancePage() {
  const { user } = useAuth()
  const [groupAttendance, setGroupAttendance] = useState<GroupAttendance[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      if (!user) return
      const { data: studentsData } = await supabase
        .from("students")
        .select("id, guruh_nomi")
        .eq("user_id", user.id)

      const studentsList = (studentsData as unknown as { id: string; guruh_nomi: string }[]) || []
      if (studentsList.length === 0) { setLoading(false); return }

      const results: GroupAttendance[] = []
      for (const sd of studentsList) {
        const { data } = await supabase
          .from("attendance_and_payments")
          .select("*")
          .eq("student_id", sd.id)
          .order("sana", { ascending: false })

        results.push({
          guruh_nomi: sd.guruh_nomi,
          studentId: sd.id,
          records: (data as AttendancePayment[]) || [],
        })
      }

      setGroupAttendance(results)
      setLoading(false)
    }
    fetch()
  }, [user])

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
      </div>
    )
  }

  if (groupAttendance.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
          <CreditCard className="size-12 opacity-30" />
          <p className="font-medium">Ma'lumotlar topilmadi</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="scroll-m-20 text-2xl font-bold tracking-tight flex items-center gap-2">
          <CreditCard className="size-6 text-primary" />
          Davomat va To'lov
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Shaxsiy davomat va to'lov holatingiz</p>
      </div>

      {groupAttendance.length === 1 ? (
        <AttendanceSection group={groupAttendance[0]} />
      ) : (
        <Tabs defaultValue={groupAttendance[0]?.guruh_nomi}>
          <TabsList>
            {groupAttendance.map((g) => (
              <TabsTrigger key={g.guruh_nomi} value={g.guruh_nomi}>{g.guruh_nomi}</TabsTrigger>
            ))}
          </TabsList>
          {groupAttendance.map((g) => (
            <TabsContent key={g.guruh_nomi} value={g.guruh_nomi} className="mt-4">
              <AttendanceSection group={g} />
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  )
}

function AttendanceSection({ group }: { group: GroupAttendance }) {
  const totalDays = group.records.length
  const presentDays = group.records.filter((r) => r.keldi_ketdi).length
  const paidMonths = group.records.filter((r) => r.tolov_status).length
  const attendanceRate = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0

  return (
    <>
      <Badge variant="secondary" className="w-fit mb-2">{group.guruh_nomi}</Badge>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-5 pb-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Davomat</p>
                <p className="text-3xl font-bold mt-1">{attendanceRate}%</p>
                <p className="text-xs text-muted-foreground mt-0.5">{presentDays}/{totalDays} kun</p>
              </div>
              <div className="size-10 rounded-full bg-chart-2/10 flex items-center justify-center">
                <TrendingUp className="size-5 text-chart-2" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5 pb-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Kelgan kunlar</p>
                <p className="text-3xl font-bold mt-1 text-chart-2">{presentDays}</p>
              </div>
              <div className="size-10 rounded-full bg-chart-2/10 flex items-center justify-center">
                <CheckCircle className="size-5 text-chart-2" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5 pb-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">To'lov qilingan</p>
                <p className="text-3xl font-bold mt-1 text-primary">{paidMonths}</p>
                <p className="text-xs text-muted-foreground mt-0.5">ta yozuv</p>
              </div>
              <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center">
                <CreditCard className="size-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Calendar className="size-4 text-primary" />Batafsil ro'yxat
          </CardTitle>
        </CardHeader>
        <Separator />
        <CardContent className="pt-0">
          {group.records.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-muted-foreground">
              <Calendar className="size-8 opacity-30" />
              <p>Hozircha yozuvlar yo'q</p>
            </div>
          ) : (
            <div className="divide-y">
              {group.records.map((r) => (
                <div key={r.id} className="flex items-center justify-between py-3 gap-4 flex-wrap">
                  <div className="flex items-center gap-3">
                    <div className={cn("size-8 rounded-full flex items-center justify-center shrink-0", r.keldi_ketdi ? "bg-chart-2/10" : "bg-destructive/10")}>
                      {r.keldi_ketdi ? <CheckCircle className="size-4 text-chart-2" /> : <XCircle className="size-4 text-destructive" />}
                    </div>
                    <span className="text-sm font-medium">{r.sana}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={r.keldi_ketdi ? "outline" : "secondary"} className={r.keldi_ketdi ? "text-chart-2 border-chart-2/30" : ""}>
                      {r.keldi_ketdi ? "Keldi" : "Kelmadi"}
                    </Badge>
                    <Badge variant={r.tolov_status ? "outline" : "secondary"} className={r.tolov_status ? "text-primary border-primary/30" : "text-muted-foreground"}>
                      {r.tolov_status ? "To'landi" : "To'lanmadi"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  )
}
