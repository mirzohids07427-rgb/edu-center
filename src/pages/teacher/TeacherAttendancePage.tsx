import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ClipboardList, CheckCircle, XCircle, CreditCard, RefreshCw, Save } from "lucide-react"
import { cn } from "@/lib/utils"

interface StudentAttRow {
  id: string
  guruh_nomi: string
  ism_familiya: string
}

export default function TeacherAttendancePage() {
  const { user } = useAuth()
  const [teacherGroups, setTeacherGroups] = useState<string[]>([])
  const [selectedGroup, setSelectedGroup] = useState<string>("")
  const [sana, setSana] = useState(new Date().toISOString().split("T")[0])
  const [students, setStudents] = useState<StudentAttRow[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedMsg, setSavedMsg] = useState("")
  const [attendance, setAttendance] = useState<Record<string, { keldi: boolean; tolov: boolean }>>({})

  const fetchGroups = async () => {
    if (!user) return
    const { data: lessonsData } = await supabase
      .from("lessons")
      .select("guruh_nomi")
      .eq("oqituvchi_id", user.id)

    const groups = [...new Set((lessonsData || []).map((l: { guruh_nomi: string }) => l.guruh_nomi))]

    // Filter only active groups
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
    setLoading(false)
  }

  useEffect(() => { fetchGroups() }, [user])

  const fetchStudents = async () => {
    if (!selectedGroup) return
    setLoading(true)

    const { data: studentsData } = await supabase
      .from("students")
      .select("id, user:users!students_user_id_fkey(ism_familiya)")
      .eq("guruh_nomi", selectedGroup)
      .order("created_at")

    const { data: attData } = await supabase
      .from("attendance_and_payments")
      .select("student_id, keldi_ketdi, tolov_status")
      .eq("sana", sana)

    const attMap: Record<string, { keldi: boolean; tolov: boolean }> = {}
    ;(attData || []).forEach((a: { student_id: string; keldi_ketdi: boolean; tolov_status: boolean }) => {
      attMap[a.student_id] = { keldi: a.keldi_ketdi, tolov: a.tolov_status }
    })

    const rows: StudentAttRow[] = ((studentsData || []) as unknown as { id: string; user: { ism_familiya: string } }[]).map((s) => ({
      id: s.id,
      guruh_nomi: selectedGroup,
      ism_familiya: s.user?.ism_familiya || "Noma'lum",
    }))

    setStudents(rows)
    setAttendance(
      rows.reduce((acc, s) => {
        acc[s.id] = attMap[s.id] || { keldi: false, tolov: false }
        return acc
      }, {} as Record<string, { keldi: boolean; tolov: boolean }>)
    )
    setLoading(false)
  }

  useEffect(() => {
    if (selectedGroup) fetchStudents()
  }, [selectedGroup, sana])

  const toggle = (studentId: string, field: "keldi" | "tolov") => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], [field]: !prev[studentId][field] },
    }))
  }

  const handleSave = async () => {
    setSaving(true)
    setSavedMsg("")

    const upsertData = students.map((s) => ({
      student_id: s.id,
      sana,
      keldi_ketdi: attendance[s.id]?.keldi || false,
      tolov_status: attendance[s.id]?.tolov || false,
    }))

    const { error } = await supabase
      .from("attendance_and_payments")
      .upsert(upsertData, { onConflict: "student_id,sana" })

    setSaving(false)
    if (!error) {
      setSavedMsg("Davomat muvaffaqiyatli saqlandi!")
      setTimeout(() => setSavedMsg(""), 3000)
    }
  }

  const todayFormatted = new Date().toLocaleDateString("uz-UZ", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  // Sort: unpaid first, then by name
  const sortedStudents = [...students].sort((a, b) => {
    const aPaid = attendance[a.id]?.tolov || false
    const bPaid = attendance[b.id]?.tolov || false
    if (aPaid !== bPaid) return aPaid ? 1 : -1
    return a.ism_familiya.localeCompare(b.ism_familiya)
  })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="scroll-m-20 text-2xl font-bold tracking-tight flex items-center gap-2">
            <ClipboardList className="size-6 text-primary" />
            Davomat va To'lov
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{todayFormatted}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={() => selectedGroup && fetchStudents()}>
            <RefreshCw className="size-4 mr-1.5" />
            Yangilash
          </Button>
          <Button size="sm" onClick={handleSave} disabled={saving || students.length === 0}>
            {saving ? null : <Save className="size-4 mr-1.5" />}
            {saving ? "Saqlanmoqda..." : "Saqlash"}
          </Button>
        </div>
      </div>

      {/* Group and date selection */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
          <Label>Sana</Label>
          <Input type="date" value={sana} onChange={(e) => setSana(e.target.value)} />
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
            <ClipboardList className="size-10 opacity-40" />
            <p>Guruhni tanlang</p>
          </CardContent>
        </Card>
      ) : loading ? (
        <div className="flex flex-col gap-3">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}
        </div>
      ) : students.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
            <p>Bu guruhda o'quvchilar yo'q</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Badge variant="secondary" className="text-sm">{selectedGroup}</Badge>
              <span className="text-muted-foreground font-normal text-sm">{students.length} ta o'quvchi</span>
            </CardTitle>
          </CardHeader>
          <Separator />
          <CardContent className="pt-0 divide-y">
            {sortedStudents.map((student) => {
              const att = attendance[student.id] || { keldi: false, tolov: false }
              return (
                <div key={student.id} className="flex items-center justify-between py-3 gap-4 flex-wrap">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-semibold shrink-0">
                      {student.ism_familiya.slice(0, 1)}
                    </div>
                    <span className="font-medium text-sm truncate">{student.ism_familiya}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggle(student.id, "keldi")}
                      className={cn(
                        "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors",
                        att.keldi ? "bg-chart-2/10 border-chart-2/30 text-chart-2" : "bg-destructive/10 border-destructive/30 text-destructive"
                      )}
                    >
                      {att.keldi ? <CheckCircle className="size-3.5" /> : <XCircle className="size-3.5" />}
                      {att.keldi ? "Keldi" : "Kelmadi"}
                    </button>
                    <button
                      onClick={() => toggle(student.id, "tolov")}
                      className={cn(
                        "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors",
                        att.tolov ? "bg-primary/10 border-primary/30 text-primary" : "bg-muted border-border text-muted-foreground"
                      )}
                    >
                      <CreditCard className="size-3.5" />
                      {att.tolov ? "To'landi" : "To'lanmadi"}
                    </button>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
