import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Spinner } from "@/components/ui/spinner"
import { KeyRound, ShieldCheck } from "lucide-react"

export default function ChangePasswordPage() {
  const { user, refreshUser } = useAuth()
  const navigate = useNavigate()
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (newPassword.length < 6) {
      setError("Parol kamida 6 ta belgidan iborat bo'lishi kerak")
      return
    }
    if (newPassword !== confirmPassword) {
      setError("Parollar mos kelmadi")
      return
    }

    setLoading(true)
    const { error: updateError } = await supabase
      .from("users")
      .update({ password_hash: newPassword, must_change_password: false })
      .eq("id", user!.id)

    setLoading(false)

    if (updateError) {
      setError("Parol yangilanmadi. Qayta urinib ko'ring.")
      return
    }

    await refreshUser()
    navigate("/dashboard")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center size-16 rounded-2xl bg-primary text-primary-foreground mb-4">
            <KeyRound className="size-8" />
          </div>
          <h1 className="scroll-m-20 text-2xl font-extrabold tracking-tight">
            Parolni o'zgartirish
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Xavfsizlik uchun parolni yangilang
          </p>
        </div>

        <Card className="border-border shadow-lg">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <ShieldCheck className="size-5 text-primary shrink-0" />
              <CardDescription className="text-sm text-foreground/80">
                Siz birinchi marta tizimga kiryapsiz. Iltimos, yangi parol o'rnating.
              </CardDescription>
            </div>
            <CardTitle className="text-xl font-semibold mt-2">Yangi parol</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex flex-col gap-2">
                <Label htmlFor="new-password">Yangi parol</Label>
                <Input
                  id="new-password"
                  type="password"
                  placeholder="Kamida 6 ta belgi"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="confirm-password">Parolni tasdiqlang</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  placeholder="Parolni qayta kiriting"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" className="w-full mt-2" disabled={loading}>
                {loading ? (
                  <>
                    <Spinner className="mr-2" />
                    Saqlanmoqda...
                  </>
                ) : (
                  "Parolni saqlash"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
