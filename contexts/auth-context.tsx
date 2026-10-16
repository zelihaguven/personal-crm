"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import type { User } from "@supabase/supabase-js"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"
import { getSupabaseConfigStatus } from "@/lib/supabase/config"

interface AuthContextValue {
  user: User | null
  isLoading: boolean
  configured: boolean
  configurationMessage: string
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const configStatus = getSupabaseConfigStatus()
  const configured = configStatus.configured
  const client = useMemo(() => configured ? createSupabaseBrowserClient() : null, [configured])
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!client) {
      setUser(null)
      setIsLoading(false)
      return
    }

    let active = true
    void client.auth.getUser().then(({ data, error }) => {
      if (!active) return
      setUser(error ? null : data.user)
      setIsLoading(false)
    })
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      setUser(session?.user ?? null)
      setIsLoading(false)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [client])

  const signIn = useCallback(async (email: string, password: string) => {
    if (!client) throw new Error(configStatus.message)
    const { data, error } = await client.auth.signInWithPassword({ email, password })
    if (error) throw new Error(error.message)
    setUser(data.user)
  }, [client, configStatus.message])

  const signOut = useCallback(async () => {
    if (!client) return
    const { error } = await client.auth.signOut()
    if (error) throw new Error(error.message)
    setUser(null)
  }, [client])

  const value = useMemo<AuthContextValue>(() => ({
    user,
    isLoading,
    configured,
    configurationMessage: configStatus.message,
    signIn,
    signOut,
  }), [user, isLoading, configured, configStatus.message, signIn, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error("useAuth must be used within an AuthProvider")
  return value
}
