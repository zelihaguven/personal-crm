import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { getSupabaseConfig, getSupabaseCookieOptions } from "@/lib/supabase/config"
import type { Database } from "@/lib/supabase/database.types"

export async function updateSupabaseSession(request: NextRequest) {
  const status = getSupabaseConfigStatusSafe()
  if (!status.configured) return NextResponse.next({ request })

  const { url, publishableKey } = getSupabaseConfig()
  let response = NextResponse.next({ request })
  const cookieOptions = getSupabaseCookieOptions()
  const supabase = createServerClient<Database>(url, publishableKey, {
    cookieOptions,
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, { ...options, ...cookieOptions })
        })
      },
    },
  })

  // Verifies the token and refreshes it when necessary; never authorize from a raw cookie.
  await supabase.auth.getClaims()
  return response
}

function getSupabaseConfigStatusSafe(): { configured: boolean } {
  try {
    return { configured: Boolean(getSupabaseConfig().url) }
  } catch {
    return { configured: false }
  }
}
