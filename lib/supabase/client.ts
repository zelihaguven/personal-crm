import { createBrowserClient } from "@supabase/ssr"
import type { SupabaseClient } from "@supabase/supabase-js"
import { getSupabaseConfig, getSupabaseCookieOptions } from "@/lib/supabase/config"
import type { Database } from "@/lib/supabase/database.types"

let browserClient: SupabaseClient<Database> | undefined

export function createSupabaseBrowserClient(): SupabaseClient<Database> {
  if (!browserClient) {
    const { url, publishableKey } = getSupabaseConfig()
    browserClient = createBrowserClient<Database>(url, publishableKey, {
      cookieOptions: getSupabaseCookieOptions(),
    })
  }
  return browserClient
}
