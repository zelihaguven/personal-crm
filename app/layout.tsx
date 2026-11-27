import type React from "react"
import type { Metadata } from "next"
import "./globals.css"
import { AuthProvider } from "@/contexts/auth-context"
import { AuthGate } from "@/components/auth/AuthGate"

export const metadata: Metadata = {
  title: "Kişisel CRM — özel çalışma alanı",
  description: "Kohort, staj, tez, CRM kayıtları ve özel günlük notlarını tek bir güvenli çalışma alanında düzenle.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>
        <AuthProvider><AuthGate>{children}</AuthGate></AuthProvider>
      </body>
    </html>
  )
}
