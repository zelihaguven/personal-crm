"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"
import { BookOpen, BriefcaseBusiness, CalendarRange, FolderKanban, Home, LogOut, NotebookPen, UsersRound, Waypoints } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth-context"
import { cn } from "@/lib/utils"

const navigation = [
  { name: "Genel bakış", href: "/", icon: Home },
  { name: "Planlar", href: "/plans", icon: CalendarRange },
  { name: "Günlük", href: "/journal", icon: NotebookPen },
  { name: "Başvurular", href: "/applications", icon: BriefcaseBusiness },
  { name: "Topluluk", href: "/community-tasks", icon: UsersRound },
  { name: "Projeler", href: "/projects", icon: FolderKanban },
  { name: "Okul", href: "/school", icon: BookOpen },
]

export function Navigation() {
  const pathname = usePathname()
  const router = useRouter()
  const { signOut } = useAuth()
  const [signOutError, setSignOutError] = useState("")

  const handleSignOut = async () => {
    setSignOutError("")
    try {
      await signOut()
      router.replace("/login")
    } catch (cause) {
      setSignOutError(cause instanceof Error ? cause.message : "Oturum kapatılamadı.")
    }
  }

  return (
    <header className="crm-header">
      <div className="crm-header-inner">
        <Link href="/" className="crm-wordmark" aria-label="Kişisel CRM genel bakış">
          <span className="crm-brand-mark"><Waypoints size={21} strokeWidth={1.8} /></span>
          <span className="crm-wordmark-text"><strong>Kişisel CRM</strong><small>program · çalışma · yaşam</small></span>
        </Link>
        <nav className="crm-nav-links" aria-label="Ana gezinme">
          {navigation.map((item) => {
            const Icon = item.icon
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`))
            return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={cn("crm-nav-link", active && "active")}>
              <Icon size={16} strokeWidth={1.8} />
              <span>{item.name}</span>
            </Link>
          })}
        </nav>
        <div className="crm-account-tools"><span className="crm-private-tag"><span className="crm-local-dot" />Özel alan</span><Button type="button" variant="ghost" size="sm" onClick={handleSignOut} aria-label="Oturumu kapat"><LogOut size={16} /><span className="crm-signout-label">Çıkış</span></Button></div>
      </div>
      {signOutError && <p className="crm-nav-error" role="alert">{signOutError}</p>}
    </header>
  )
}
