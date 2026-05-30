import React, { createContext, useContext, useState, useEffect } from "react"
import { supabase, type AppUser } from "@/lib/supabase"

interface AuthContextType {
  user: AppUser | null
  loading: boolean
  login: (login: string, password: string) => Promise<{ error?: string }>
  logout: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem("app_user")
    if (stored) {
      try {
        setUser(JSON.parse(stored))
      } catch {
        localStorage.removeItem("app_user")
      }
    }
    setLoading(false)
  }, [])

  const login = async (loginVal: string, password: string): Promise<{ error?: string }> => {
    const { data: userData, error } = await supabase
      .from("users")
      .select("id, ism_familiya, login, password_hash, role, must_change_password")
      .eq("login", loginVal)
      .maybeSingle()

    if (error || !userData) {
      return { error: "Login yoki parol noto'g'ri" }
    }

    // Simple password check (plain text for prototype)
    if (userData.password_hash !== password) {
      return { error: "Login yoki parol noto'g'ri" }
    }

    const appUser: AppUser = {
      id: userData.id,
      ism_familiya: userData.ism_familiya,
      login: userData.login,
      role: userData.role,
      must_change_password: userData.must_change_password,
    }

    setUser(appUser)
    localStorage.setItem("app_user", JSON.stringify(appUser))
    return {}
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("app_user")
  }

  const refreshUser = async () => {
    if (!user) return
    const { data } = await supabase
      .from("users")
      .select("id, ism_familiya, login, role, must_change_password")
      .eq("id", user.id)
      .maybeSingle()
    if (data) {
      const updated: AppUser = {
        id: data.id,
        ism_familiya: data.ism_familiya,
        login: data.login,
        role: data.role,
        must_change_password: data.must_change_password,
      }
      setUser(updated)
      localStorage.setItem("app_user", JSON.stringify(updated))
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
