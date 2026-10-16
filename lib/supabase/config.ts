export interface SupabasePublicConfig {
  url: string
  publishableKey: string
}

function validateProjectUrl(value: string): boolean {
  try {
    const url = new URL(value)
    const localHost = url.hostname === "localhost" || url.hostname === "127.0.0.1"
    return (url.protocol === "https:" || (localHost && url.protocol === "http:")) && !url.username && !url.password
  } catch {
    return false
  }
}

function isPublicKey(value: string): boolean {
  if (value.startsWith("sb_publishable_")) return true
  if (!value.startsWith("eyJ")) return false
  try {
    const payloadPart = value.split(".")[1]
    if (!payloadPart) return false
    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/")
    const padded = normalized.padEnd(normalized.length + ((4 - normalized.length % 4) % 4), "=")
    const payload = JSON.parse(atob(padded)) as { role?: unknown }
    return payload.role !== "service_role"
  } catch {
    return false
  }
}

export function getSupabaseConfigStatus(): { configured: boolean; message: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? ""
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? ""
  if (!url || !publishableKey) {
    return {
      configured: false,
      message: "Supabase henüz bağlanmadı. Proje URL'si ve publishable key eklendiğinde e-posta ile giriş etkinleşecek.",
    }
  }
  if (!validateProjectUrl(url)) {
    return {
      configured: false,
      message: "Supabase proje URL'si geçersiz. HTTPS kullanın; yalnızca localhost için HTTP kabul edilir.",
    }
  }
  if (!isPublicKey(publishableKey)) {
    return {
      configured: false,
      message: "Güvenli publishable key biçimi tanınmadı. Supabase Connect ekranındaki publishable key'i kontrol edin; secret/service_role key kullanmayın.",
    }
  }
  return { configured: true, message: "" }
}

export function hasSupabaseConfig(): boolean {
  return getSupabaseConfigStatus().configured
}

export function getSupabaseConfig(): SupabasePublicConfig {
  const status = getSupabaseConfigStatus()
  if (!status.configured) throw new Error(status.message)
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL!.trim(),
    publishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!.trim(),
  }
}

export function getSupabaseCookieOptions() {
  const configuredOrigin = process.env.NEXT_PUBLIC_APP_ORIGIN?.trim() ?? ""
  const isExplicitLocalHttp = configuredOrigin.startsWith("http://localhost") || configuredOrigin.startsWith("http://127.0.0.1")
  return {
    path: "/",
    sameSite: isExplicitLocalHttp ? "lax" as const : "none" as const,
    secure: !isExplicitLocalHttp,
  }
}
