"use client"

import { useEffect, type ReactNode } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { DataProvider } from "@/contexts/data-context"
import { Navigation } from "@/components/navigation"
import { useAuth } from "@/contexts/auth-context"

function AuthLoading() {
  return <main className="crm-auth-state" aria-busy="true"><div className="crm-auth-card"><span className="crm-eyebrow">KİŞİSEL ÇALIŞMA ALANI</span><h1>Güvenli alan açılıyor…</h1><p>Oturum doğrulanıyor.</p></div></main>
}

function SetupRequired({ message }: { message: string }) {
  return <main className="crm-auth-state"><section className="crm-auth-card"><span className="crm-eyebrow">SUPABASE BAĞLANTISI BEKLENİYOR</span><h1>Özel çalışma alanı henüz bağlanmadı.</h1><p>{message}</p><p>Bu uygulama yerel veriye geri dönmez; proje bağlanana ve şema uygulanana kadar hiçbir kayıt buluta yazılmaz.</p><Link className="crm-link-button" href="/login">Kurulum bilgilerini gör</Link></section></main>
}

export function AuthGate({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, isLoading, configured, configurationMessage } = useAuth()

  useEffect(() => {
    if (pathname !== "/login" && configured && !isLoading && !user) router.replace("/login")
  }, [pathname, configured, isLoading, user, router])

  if (pathname === "/login") return children
  if (!configured) return <SetupRequired message={configurationMessage} />
  if (isLoading) return <AuthLoading />
  if (!user) return <AuthLoading />

  return <DataProvider key={user.id}><Navigation /><main id="main-content" className="crm-main">{children}</main></DataProvider>
}
