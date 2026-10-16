export interface JournalEntry {
  id: string
  userId: string
  planId: string | null
  entryDate: string
  title: string
  body: string
  tags: string[]
  createdAt: string
  updatedAt: string
}

export type JournalEntryDraft = Omit<JournalEntry, "id" | "userId" | "createdAt" | "updatedAt">
