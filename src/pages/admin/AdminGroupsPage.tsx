import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ClipboardList, Plus, RefreshCw, Trash2, Pencil, Power, PowerOff } from "lucide-react"

interface GroupRow {
  id: string
  nomi: string
  faol: boolean
}

export default function AdminGroupsPage() {
  const [groups, setGroups] = useState<GroupRow[]>([])
  const [studentCounts, setStudentCounts] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)

  const [openGroupDialog, setOpenGroupDialog] = useState(false)
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null)
  const [groupForm, setGroupForm] = useState({ nomi: "" })
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [error, setError] = useState("")

  const fetchData = async () => {
    setLoading(true)
    const [groupsRes, studentsRes] = await Promise.all([
      supabase.from("groups").select("*").order("nomi"),
      supabase.from("students").select("guruh_nomi"),
    ])
    setGroups((groupsRes.data as GroupRow[]) || [])

    const counts: Record<string, number> = {}
    ;(studentsRes.data || []).forEach((s: { guruh_nomi: string }) => {
      counts[s.guruh_nomi] = (counts[s.guruh_nomi] || 0) + 1
    })
    setStudentCounts(counts)
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const openCreateGroup = () => {
    setEditingGroupId(null)
    setGroupForm({ nomi: "" })
    setError("")
    setOpenGroupDialog(true)
  }

  const openEditGroup = (g: GroupRow) => {
    setEditingGroupId(g.id)
    setGroupForm({ nomi: g.nomi })
    setError("")
    setOpenGroupDialog(true)
  }

  const handleSaveGroup = async () => {
    setError("")
    if (!groupForm.nomi) { setError("Guruh nomini kiriting"); return }
    setSaving(true)

    if (editingGroupId) {
      const oldGroup = groups.find((g) => g.id === editingGroupId)
      const { error: err } = await supabase.from("groups").update({ nomi: groupForm.nomi }).eq("id", editingGroupId)
      if (!err && oldGroup && oldGroup.nomi !== groupForm.nomi) {
        await supabase.from("students").update({ guruh_nomi: groupForm.nomi }).eq("guruh_nomi", oldGroup.nomi)
        await supabase.from("lessons").update({ guruh_nomi: groupForm.nomi }).eq("guruh_nomi", oldGroup.nomi)
      }
      setSaving(false)
      if (err) { setError(err.message); return }
    } else {
      const { error: err } = await supabase.from("groups").insert({ nomi: groupForm.nomi })
      setSaving(false)
      if (err) { setError(err.message); return }
    }

    setOpenGroupDialog(false)
    fetchData()
  }

  const handleToggleActive = async (g: GroupRow) => {
    const newFaol = !g.faol
    await supabase.from("groups").update({ faol: newFaol }).eq("id", g.id)
    fetchData()
  }

  const handleDeleteGroup = async (g: GroupRow) => {
    if (!confirm(`"${g.nomi}" guruhini o'chirishni tasdiqlaysizmi? Bu guruhga oid barcha ma'lumotlar (o'quvchilar, darslar, davomat, imtihonlar, qaydlar, vazifalar) ham o'chib ketadi!`)) return
    setDeleting(g.id)
    // Use the cascade delete function
    await supabase.rpc("delete_group_cascade" as never, { p_group_nomi: g.nomi } as never)
    setDeleting(null)
    fetchData()
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="scroll-m-20 text-2xl font-bold tracking-tight flex items-center gap-2">
            <ClipboardList className="size-6 text-primary" />
            Guruhlar
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Guruhlarni boshqarish, faollashtirish va to'xtatish
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchData}>
            <RefreshCw className="size-4 mr-1.5" />
            Yangilash
          </Button>
          <Button size="sm" onClick={openCreateGroup}>
            <Plus className="size-4 mr-1.5" />
            Yangi guruh
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 flex flex-col gap-3">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
            </div>
          ) : groups.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-10 text-muted-foreground">
              <ClipboardList className="size-10 opacity-40" />
              <p>Hozircha guruhlar yo'q</p>
              <Button size="sm" variant="outline" onClick={openCreateGroup}>
                <Plus className="size-4 mr-1.5" /> Guruh yaratish
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Guruh nomi</TableHead>
                  <TableHead>Holati</TableHead>
                  <TableHead>O'quvchilar</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {groups.map((g) => (
                  <TableRow key={g.id} className={!g.faol ? "opacity-50" : ""}>
                    <TableCell className="font-medium">
                      <Badge variant={g.faol ? "secondary" : "outline"}>{g.nomi}</Badge>
                    </TableCell>
                    <TableCell>
                      {g.faol ? (
                        <Badge variant="outline" className="text-chart-2 border-chart-2/30">Faol</Badge>
                      ) : (
                        <Badge variant="outline" className="text-muted-foreground">To'xtatilgan</Badge>
                      )}
                    </TableCell>
                    <TableCell>{studentCounts[g.nomi] || 0} ta</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          title={g.faol ? "To'xtatish" : "Faollashtirish"}
                          onClick={() => handleToggleActive(g)}
                        >
                          {g.faol ? <PowerOff className="size-3.5 text-muted-foreground" /> : <Power className="size-3.5 text-chart-2" />}
                        </Button>
                        <Button variant="ghost" size="icon-sm" onClick={() => openEditGroup(g)}>
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-muted-foreground hover:text-destructive"
                          disabled={deleting === g.id}
                          onClick={() => handleDeleteGroup(g)}
                        >
                          {deleting === g.id ? <Spinner /> : <Trash2 className="size-3.5" />}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={openGroupDialog} onOpenChange={setOpenGroupDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingGroupId ? "Guruhni tahrirlash" : "Yangi guruh"}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
            <div className="flex flex-col gap-2">
              <Label>Guruh nomi</Label>
              <Input placeholder="Masalan: 9-A, Matematika" value={groupForm.nomi} onChange={(e) => setGroupForm({ nomi: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenGroupDialog(false)}>Bekor qilish</Button>
            <Button onClick={handleSaveGroup} disabled={saving}>
              {saving ? <Spinner className="mr-2" /> : null}
              Saqlash
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
