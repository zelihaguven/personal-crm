"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowDownToLine, LockKeyhole, Waypoints } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/contexts/auth-context"
import { downloadLegacyLocalBackup } from "@/lib/storage/workspace"

export default function LoginPage() {
  const router = useRouter()
  const { user, isLoading, configured, configurationMessage, signIn } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (configured && !isLoading && user) router.replace("/")
  }, [configured, isLoading, user, router])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")
    setSubmitting(true)
    try {
      await signIn(email.trim(), password)
      router.replace("/")
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Giriş yapılamadı. Bilgilerini kontrol et.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="crm-login-page">
      <section className="crm-login-panel">
        <Link href="/login" className="crm-wordmark crm-login-wordmark" aria-label="Kişisel CRM">
          <span className="crm-brand-mark"><Waypoints size={22} strokeWidth={1.8} /></span>
          <span className="crm-wordmark-text"><strong>Kişisel CRM</strong><small>program · çalışma · yaşam</small></span>
        </Link>

        {!configured ? (
          <div className="crm-setup-notice" role="status">
            <LockKeyhole size={22} />
            <div><span className="crm-eyebrow">HESAP BAĞLANTISI BEKLENİYOR</span><h1>Özel günlüğün için Supabase’i bağla.</h1><p>{configurationMessage}</p>
              <ol><li>Supabase’te ücretsiz bir proje seç.</li><li><code>supabase/migrations/0001_unified_crm.sql</code> dosyasını uygula.</li><li><code>.env.local</code> içine proje URL’si ve publishable key ekle.</li><li>İlk hesabı Supabase Auth → Users bölümünden oluştur.</li></ol>
              <p className="crm-setup-boundary">Eski tarayıcı kayıtları buluta aktarılmaz. Hiçbir veri bu ekrandan gönderilmez.</p>
              <div className="crm-login-actions"><Button type="button" variant="secondary" onClick={downloadLegacyLocalBackup}><ArrowDownToLine size={16} className="mr-2" />Eski yerel kayıtları indir</Button><a href="https://supabase.com/pricing" target="_blank" rel="noreferrer">Ücretsiz plan bilgisi</a></div>
            </div>
          </div>
        ) : (
          <>
            <span className="crm-eyebrow">ÖZEL ÇALIŞMA ALANI</span>
            <h1 className="crm-display-title">Kaldığın yerden devam et.</h1>
            <p className="crm-lede">Planların, CRM kayıtların ve günlük notların yalnızca hesabında görünür.</p>
            <form onSubmit={submit} className="crm-login-form">
              <div className="space-y-2"><Label htmlFor="login-email">E-posta</Label><Input id="login-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></div>
              <div className="space-y-2"><Label htmlFor="login-password">Şifre</Label><Input id="login-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></div>
              {error && <p className="crm-form-error" role="alert">{error}</p>}
              <Button type="submit" className="w-full" disabled={submitting}>{submitting ? "Giriş yapılıyor…" : "Giriş yap"}</Button>
            </form>
            <p className="crm-login-footnote">Yeni hesapları uygulama içinden açmıyoruz. İlk hesabı Supabase Auth panelinden ekleyebilirsin.</p>
            <Button type="button" variant="ghost" size="sm" onClick={downloadLegacyLocalBackup}><ArrowDownToLine size={15} className="mr-2" />Eski tarayıcı verisini indir</Button>
          </>
        )}
        <footer className="crm-login-footer"><span>Supabase Free hedeflenir; ücretli yükseltme otomatik yapılmaz.</span><a href="https://supabase.com/docs/guides/platform/billing-on-supabase" target="_blank" rel="noreferrer">Ücretsiz plan sınırları</a></footer>
      </section>
    </main>
  )
}
