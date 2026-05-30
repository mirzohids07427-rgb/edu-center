import { useEffect, useState } from "react"
import { supabase, type Setting } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Spinner } from "@/components/ui/spinner"
import { Phone, Send, CheckCircle } from "lucide-react"

export default function AdminContactSettingsPage() {
  const [settings, setSettings] = useState<Setting[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedMsg, setSavedMsg] = useState("")

  const [telegramLink, setTelegramLink] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("settings")
        .select("*")
        .in("kalit", ["telegram_link", "phone_number"])
      setSettings((data as Setting[]) || [])

      const tl = (data as Setting[])?.find((s) => s.kalit === "telegram_link")
      const pn = (data as Setting[])?.find((s) => s.kalit === "phone_number")
      setTelegramLink(tl?.qiymat || "")
      setPhoneNumber(pn?.qiymat || "")
      setLoading(false)
    }
    fetch()
  }, [])

  const handleSave = async () => {
    setSaving(true)
    setSavedMsg("")

    const existingTelegram = settings.find((s) => s.kalit === "telegram_link")
    const existingPhone = settings.find((s) => s.kalit === "phone_number")

    if (existingTelegram) {
      await supabase.from("settings").update({ qiymat: telegramLink }).eq("id", existingTelegram.id)
    } else {
      await supabase.from("settings").insert({ kalit: "telegram_link", qiymat: telegramLink })
    }

    if (existingPhone) {
      await supabase.from("settings").update({ qiymat: phoneNumber }).eq("id", existingPhone.id)
    } else {
      await supabase.from("settings").insert({ kalit: "phone_number", qiymat: phoneNumber })
    }

    setSaving(false)
    setSavedMsg("Saqlandi!")
    setTimeout(() => setSavedMsg(""), 3000)
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="scroll-m-20 text-2xl font-bold tracking-tight flex items-center gap-2">
          <Phone className="size-6 text-primary" />
          Bog'lanish sozlamalari
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Foydalanuvchilar ko'radigan bog'lanish ma'lumotlarini kiriting
        </p>
      </div>

      {loading ? (
        <Card><CardContent className="py-8"><Spinner /></CardContent></Card>
      ) : (
        <Card>
          <CardContent className="pt-5 pb-5 flex flex-col gap-6">
            {savedMsg && (
              <Alert className="border-chart-2/30 bg-chart-2/5">
                <CheckCircle className="size-4 text-chart-2" />
                <AlertDescription className="text-chart-2">{savedMsg}</AlertDescription>
              </Alert>
            )}

            <div className="flex flex-col gap-2">
              <Label className="flex items-center gap-2">
                <Send className="size-4 text-[#2AABEE]" />
                Telegram profil havolasi
              </Label>
              <Input
                placeholder="https://t.me/admin_username"
                value={telegramLink}
                onChange={(e) => setTelegramLink(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Foydalanuvchi bosganda Telegram profilingiz ochiladi
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <Label className="flex items-center gap-2">
                <Phone className="size-4 text-primary" />
                Telefon raqam
              </Label>
              <Input
                placeholder="+998901234567"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Foydalanuvchi bosganda qo'ng'iroq qiladi
              </p>
            </div>

            <Button onClick={handleSave} disabled={saving} className="w-fit">
              {saving ? <Spinner className="mr-2" /> : null}
              Saqlash
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
