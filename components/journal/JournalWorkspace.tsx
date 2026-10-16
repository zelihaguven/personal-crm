"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react"
import { BookOpen, CalendarDays, LockKeyhole, NotebookPen, Plus, Search, Save, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useData } from "@/contexts/data-context"
import type { JournalEntryDraft } from "@/lib/journal/types"

const today = () => new Date().toISOString().slice(0, 10)
const blankEntry = (): JournalEntryDraft => ({ planId: null, entryDate: today(), title: "", body: "", tags: [] })
const dateLabel = (value: string) => {
  const date = new Date(`${value}T12:00:00`)
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric" }).format(date)
}

export function JournalWorkspace() {
  const { journalEntries, plans, isLoaded, addJournalEntry, updateJournalEntry, deleteJournalEntry } = useData()
  const [search, setSearch] = useState("")
  const [activeId, setActiveId] = useState<string | null>(null)
  const [createMode, setCreateMode] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState<JournalEntryDraft>(blankEntry)
  const [formError, setFormError] = useState("")
  const [saving, setSaving] = useState(false)
  const activeEntry = journalEntries.find((entry) => entry.id === activeId) ?? null

  useEffect(() => {
    if (!isLoaded || createMode || editingId || activeId || !journalEntries.length) return
    setActiveId(journalEntries[0].id)
  }, [isLoaded, createMode, editingId, activeId, journalEntries])

  const filteredEntries = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("tr-TR")
    if (!query) return journalEntries
    return journalEntries.filter((entry) => [entry.title, entry.body, ...entry.tags].join(" ").toLocaleLowerCase("tr-TR").includes(query))
  }, [journalEntries, search])

  const startNew = () => {
    setCreateMode(true)
    setEditingId(null)
    setDraft(blankEntry())
    setFormError("")
  }
  const startEdit = (entry: (typeof journalEntries)[number]) => {
    setCreateMode(false)
    setActiveId(entry.id)
    setEditingId(entry.id)
    setDraft({ planId: entry.planId, entryDate: entry.entryDate, title: entry.title, body: entry.body, tags: entry.tags })
    setFormError("")
  }
  const cancelEdit = () => {
    setCreateMode(false)
    setEditingId(null)
    setFormError("")
  }
  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError("")
    if (!draft.body.trim()) {
      setFormError("Günlük metni boş bırakılamaz.")
      return
    }
    setSaving(true)
    const normalized = { ...draft, title: draft.title.trim(), body: draft.body.trim(), tags: [...new Set(draft.tags.map((tag) => tag.trim()).filter(Boolean))] }
    try {
      if (editingId) await updateJournalEntry(editingId, normalized)
      else await addJournalEntry(normalized)
      setCreateMode(false)
      setEditingId(null)
      setActiveId(editingId)
      setDraft(blankEntry())
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : "Günlük kaydı kaydedilemedi.")
    } finally {
      setSaving(false)
    }
  }
  const remove = async (id: string) => {
    if (!window.confirm("Bu günlük kaydını kalıcı olarak silmek istiyor musun?")) return
    try {
      await deleteJournalEntry(id)
      if (activeId === id) setActiveId(null)
      if (editingId === id) setEditingId(null)
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : "Günlük kaydı silinemedi.")
    }
  }

  if (!isLoaded) return <div className="crm-page" aria-busy="true"><div className="crm-page-heading"><div><p className="crm-eyebrow">ÖZEL GÜNLÜK</p><h1 className="crm-display-title">Düşünceler yükleniyor.</h1></div></div><div className="crm-skeleton-panel" /></div>

  return <div className="crm-page crm-journal-page">
    <section className="crm-journal-hero">
      <div><p className="crm-eyebrow">KİŞİSEL · YALNIZCA HESABINDA</p><h1 className="crm-display-title">Düşüncelerine <em>yer aç.</em></h1><p className="crm-lede">Günlük notlarını planlarına bağla; özel kayıtların başka hesaplara açılmaz.</p></div>
      <div className="crm-journal-lock"><LockKeyhole size={18} /><span>Hesap korumalı</span></div>
    </section>

    <div className="crm-journal-toolbar">
      <label className="crm-search crm-journal-search"><Search size={15} /><Input aria-label="Günlük kayıtlarında ara" placeholder="Notlarda ara…" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
      <Button onClick={startNew}><Plus size={16} className="mr-2" />Yeni kayıt</Button>
    </div>

    <div className="crm-journal-layout">
      <aside className="crm-journal-list" aria-label="Günlük kayıtları">
        <div className="crm-journal-list-heading"><span>{filteredEntries.length} kayıt</span><span>En yeni önce</span></div>
        {filteredEntries.length ? filteredEntries.map((entry) => {
          const linkedPlan = plans.find((plan) => plan.id === entry.planId)
          return <article key={entry.id} className={`crm-journal-list-item ${activeId === entry.id ? "active" : ""}`}>
            <button type="button" className="crm-journal-entry-select" onClick={() => { setActiveId(entry.id); setCreateMode(false); setEditingId(null); setFormError("") }}>
              <span className="crm-journal-entry-date"><CalendarDays size={13} />{dateLabel(entry.entryDate)}</span>
              <strong>{entry.title || "Başlıksız kayıt"}</strong>
              <span className="crm-journal-entry-preview">{entry.body}</span>
              {linkedPlan && <span className="crm-journal-plan-tag"><BookOpen size={12} />{linkedPlan.title}</span>}
              {!!entry.tags.length && <span className="crm-journal-tags">{entry.tags.slice(0, 3).map((tag) => <i key={tag}>{tag}</i>)}</span>}
            </button>
            <Button type="button" variant="ghost" size="icon" aria-label={`${entry.title || "Günlük kaydı"} kaydını sil`} onClick={() => void remove(entry.id)}><Trash2 size={15} /></Button>
          </article>
        }) : <div className="crm-journal-empty"><NotebookPen size={22} /><strong>{search ? "Eşleşen kayıt yok." : "Henüz günlük kaydı yok."}</strong><p>{search ? "Başka bir kelime deneyebilirsin." : "İlk notunu ekleyerek başla. Buradaki yazılar yalnızca senin hesabında görünür."}</p></div>}
      </aside>

      <section className="crm-journal-editor" aria-label="Günlük kaydı ayrıntısı">
        {createMode || editingId !== null || !activeEntry ? (
          <form onSubmit={save}>
            <header className="crm-journal-editor-heading"><div><p className="crm-eyebrow">{editingId ? "KAYDI DÜZENLE" : "YENİ KAYIT"}</p><h2>{editingId ? "Notunu güncelle." : "Aklından geçenleri yaz."}</h2></div><Button type="button" variant="ghost" size="icon" aria-label="Düzenlemeyi kapat" onClick={cancelEdit}><X size={17} /></Button></header>
            <div className="crm-journal-fields">
              <div className="space-y-2"><Label htmlFor="journal-title">Başlık <span className="crm-optional">(isteğe bağlı)</span></Label><Input id="journal-title" maxLength={180} value={draft.title} onChange={(event) => setDraft((value) => ({ ...value, title: event.target.value }))} placeholder="Bugünden aklında kalan…" /></div>
              <div className="crm-journal-form-row"><div className="space-y-2"><Label htmlFor="journal-date">Tarih</Label><Input id="journal-date" type="date" value={draft.entryDate} onChange={(event) => setDraft((value) => ({ ...value, entryDate: event.target.value }))} required /></div>
                <div className="space-y-2"><Label htmlFor="journal-plan">Planla ilişkilendir <span className="crm-optional">(isteğe bağlı)</span></Label><select id="journal-plan" className="crm-journal-select" value={draft.planId ?? ""} onChange={(event) => setDraft((value) => ({ ...value, planId: event.target.value || null }))}><option value="">Bağlantı yok</option>{plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.title}</option>)}</select></div></div>
              <div className="space-y-2"><Label htmlFor="journal-tags">Etiketler <span className="crm-optional">(virgülle ayır)</span></Label><Input id="journal-tags" value={draft.tags.join(", ")} onChange={(event) => setDraft((value) => ({ ...value, tags: event.target.value.split(",").map((tag) => tag.trim()).filter(Boolean) }))} placeholder="öğrenme, fikir, haftalık değerlendirme" /></div>
              <div className="space-y-2"><Label htmlFor="journal-body">Günlük metni</Label><Textarea id="journal-body" className="crm-journal-textarea" value={draft.body} onChange={(event) => setDraft((value) => ({ ...value, body: event.target.value }))} placeholder="Bugün neler oldu? Neyi fark ettin?" required /></div>
            </div>
            {formError && <p className="crm-form-error" role="alert">{formError}</p>}
            <footer className="crm-journal-editor-actions"><Button type="submit" disabled={saving || !draft.body.trim()}><Save size={15} className="mr-2" />{saving ? "Kaydediliyor…" : "Kaydet"}</Button>{editingId && <Button type="button" variant="outline" onClick={cancelEdit}>Vazgeç</Button>}</footer>
          </form>
        ) : (
          <article className="crm-journal-reading"><header className="crm-journal-editor-heading"><div><p className="crm-eyebrow">{dateLabel(activeEntry.entryDate)}</p><h2>{activeEntry.title || "Başlıksız kayıt"}</h2></div><Button type="button" variant="outline" size="sm" onClick={() => startEdit(activeEntry)}>Düzenle</Button></header>
            {activeEntry.planId && plans.find((plan) => plan.id === activeEntry.planId) && <p className="crm-journal-linked-plan"><BookOpen size={15} />{plans.find((plan) => plan.id === activeEntry.planId)?.title}</p>}
            {!!activeEntry.tags.length && <div className="crm-journal-tags">{activeEntry.tags.map((tag) => <i key={tag}>{tag}</i>)}</div>}
            <p className="crm-journal-reading-body">{activeEntry.body}</p>
            <footer className="crm-journal-updated">Son düzenleme: {dateLabel(activeEntry.updatedAt.slice(0, 10))}</footer>
          </article>
        )}
      </section>
    </div>
  </div>
}
