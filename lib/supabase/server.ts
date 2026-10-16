import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { getSupabaseConfig, getSupabaseCookieOptions } from "@/lib/supabase/config"
import type { Database } from "@/lib/supabase/database.types"

export async function createSupabaseServerClient() {
  const { url, publishableKey } = getSupabaseConfig()
  const cookieStore = await cookies()
  return createServerClient<Database>(url, publishableKey, {
    cookieOptions: getSupabaseCookieOptions(),
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, { ...options, ...getSupabaseCookieOptions() })
          })
        } catch {
          // Server Components cannot write cookies; middleware refreshes sessions.
        }
      },
    },
  })
}
