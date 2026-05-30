import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Spinner } from "@/components/ui/spinner"
import { BookOpen, GraduationCap } from "lucide-react"

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [loginVal, setLoginVal] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    const result = await login(loginVal, password)
    setLoading(false)

    if (result.error) {
      setError(result.error)
      return
    }

    const stored = localStorage.getItem("app_user")
    if (stored) {
      const user = JSON.parse(stored)
      if (user.must_change_password) {
        navigate("/change-password")
      } else {
        navigate("/dashboard")
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo / Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center size-16 rounded-2xl bg-primary text-primary-foreground mb-4">
            <GraduationCap className="size-8" />
          </div>
          <h1 className="scroll-m-20 text-3xl font-extrabold tracking-tight text-balance">
            EduCenter
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Repetitorlik boshqaruv tizimi</p>
        </div>

        <Card className="border-border shadow-lg">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-2xl font-semibold text-center">Kirish</CardTitle>
            <CardDescription className="text-center">
              Login va parolingizni kiriting
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex flex-col gap-2">
                <Label htmlFor="login">Login</Label>
                <Input
                  id="login"
                  type="text"
                  placeholder="loginni kiriting"
                  value={loginVal}
                  onChange={(e) => setLoginVal(e.target.value)}
                  required
                  autoComplete="username"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="password">Parol</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
              </div>

              <Button type="submit" className="w-full mt-2" disabled={loading}>
                {loading ? (
                  <>
                    <Spinner className="mr-2" />
                    Kirish...
                  </>
                ) : (
                  "Tizimga kirish"
                )}
              </Button>
            </form>

            <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground justify-center">
              <BookOpen className="size-3.5" />
              <span>Faqat admin tomonidan berilgan login bilan kiring</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
