import { useEffect, useState } from "react"
import { supabase, type Setting } from "@/lib/supabase"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { Phone, Send } from "lucide-react"

export default function ContactPage() {
  const [settings, setSettings] = useState<Setting[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("settings")
        .select("*")
        .in("kalit", ["telegram_link", "phone_number"])
      setSettings((data as Setting[]) || [])
      setLoading(false)
    }
    fetch()
  }, [])

  const getValue = (kalit: string) => {
    const s = settings.find((s) => s.kalit === kalit)
    return s?.qiymat || ""
  }

  const telegramLink = getValue("telegram_link")
  const phoneNumber = getValue("phone_number")

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="scroll-m-20 text-2xl font-bold tracking-tight flex items-center gap-2">
          <Phone className="size-6 text-primary" />
          Administrator bilan bog'lanish
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Savollar uchun administratorga murojaat qiling
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {telegramLink && (
            <a href={telegramLink} target="_blank" rel="noopener noreferrer" className="block">
              <Card className="cursor-pointer hover:shadow-md transition-shadow border-[#2AABEE]/30 bg-[#2AABEE]/5 h-full">
                <CardContent className="pt-5 pb-5 flex flex-col items-center gap-3">
                  <div className="size-14 rounded-2xl bg-[#2AABEE]/10 flex items-center justify-center">
                    <Send className="size-7 text-[#2AABEE]" />
                  </div>
                  <h3 className="font-semibold text-base">Telegram orqali bog'lanish</h3>
                  <Button size="sm" className="bg-[#2AABEE] hover:bg-[#229ED9] text-white">
                    <Send className="size-4 mr-1.5" />
                    Ochish
                  </Button>
                </CardContent>
              </Card>
            </a>
          )}

          {phoneNumber && (
            <a href={`tel:${phoneNumber}`} className="block">
              <Card className="cursor-pointer hover:shadow-md transition-shadow border-primary/30 bg-primary/5 h-full">
                <CardContent className="pt-5 pb-5 flex flex-col items-center gap-3">
                  <div className="size-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <Phone className="size-7 text-primary" />
                  </div>
                  <h3 className="font-semibold text-base">Telefon orqali bog'lanish</h3>
                  <p className="text-sm text-muted-foreground font-mono">{phoneNumber}</p>
                  <Button size="sm">
                    <Phone className="size-4 mr-1.5" />
                    Qo'ng'iroq qilish
                  </Button>
                </CardContent>
              </Card>
            </a>
          )}

          {!telegramLink && !phoneNumber && (
            <Card className="col-span-full">
              <CardContent className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
                <Phone className="size-12 opacity-30" />
                <p>Hali bog'lanish ma'lumotlari kiritilmagan</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
