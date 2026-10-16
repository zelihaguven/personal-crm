const LEGACY_WORKSPACE_KEYS = [
  "personal-crm.workspace.v1",
  "applications",
  "communityTasks",
  "projects",
  "courses",
] as const

/**
 * Download old browser-local records only after an explicit user click. This helper never runs
 * during sign-in or app startup, never reads the old fake-auth keys, and never sends data away.
 */
export function downloadLegacyLocalBackup(): void {
  const records: Record<string, unknown> = {}
  for (const key of LEGACY_WORKSPACE_KEYS) {
    const raw = localStorage.getItem(key)
    if (raw === null) continue
    try {
      records[key] = JSON.parse(raw) as unknown
    } catch {
      records[key] = { raw, parseError: true }
    }
  }

  const backup = {
    format: "personal-crm-browser-backup/v1",
    exportedAt: new Date().toISOString(),
    source: "This browser only; not uploaded to Supabase.",
    records,
  }
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = `personal-crm-local-yedek-${new Date().toISOString().slice(0, 10)}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}

export function workspaceJson(value: unknown): string {
  return JSON.stringify(value, null, 2)
}
