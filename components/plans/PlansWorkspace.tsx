"use client"

import { useMemo, useState } from "react"
import { CalendarDays, ChevronRight, CircleHelp, GraduationCap, Layers3, Pencil, Plus, Search, Trash2, BriefcaseBusiness, UsersRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useData } from "@/contexts/data-context"
import { PlanDetailsDialog } from "@/components/plans/PlanDetailsDialog"
import { PlanFormDialog } from "@/components/plans/PlanFormDialog"
import { builtInTemplates, localDateISO, planKindLabels, planStatusLabels, sortPhasesChronologically } from "@/lib/planning/templates"
import type { PlanKind, ProgramPlan } from "@/lib/planning/types"

const filters: Array<{ value: "all" | PlanKind; label: string }> = [
  { value: "all", label: "Tümü" },
  { value: "cohort", label: "Kohortlar" },
  { value: "internship", label: "Stajlar" },
  { value: "thesis", label: "Tezler" },
  { value: "personal_project", label: "Kişisel projeler" },
  { value: "other", label: "Diğer" },
]

const kindIcons = {
  cohort: UsersRound,
  internship: BriefcaseBusiness,
  thesis: GraduationCap,
  personal_project: Layers3,
  other: CircleHelp,
}

function dateLabel(value: string): string {
  if (!value) return "Tarih belirlenmedi"
  const date = new Date(`${value}T12:00:00`)
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", year: "numeric" }).format(date)
}

function nextMilestone(plan: ProgramPlan): { label: string; date: string } | null {
  const today = localDateISO()
  const candidates = [
    ...sortPhasesChronologically(plan.phases).map((phase) => ({ label: phase.name, date: phase.startDate })),
    ...plan.tasks.filter((task) => task.status !== "done").map((task) => ({ label: task.title, date: task.dueDate })),
  ].filter((item) => item.date >= today).sort((a, b) => a.date.localeCompare(b.date))
  return candidates[0] ?? null
}

export function PlansWorkspace() {
  const { plans, planTemplates, addPlan, updatePlan, deletePlan, savePlanTemplate, deletePlanTemplate } = useData()
  const [filter, setFilter] = useState<"all" | PlanKind>("all")
  const [search, setSearch] = useState("")
  const [formOpen, setFormOpen] = useState(false)
  const [editingPlan, setEditingPlan] = useState<ProgramPlan | null>(null)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [showTemplates, setShowTemplates] = useState(false)
  const [initialTemplateId, setInitialTemplateId] = useState<string | null>(null)
  const availableTemplates = useMemo(() => [...builtInTemplates, ...planTemplates.filter((item) => item.custom)], [planTemplates])

  const visiblePlans = useMemo(() => plans
    .filter((plan) => filter === "all" || plan.kind === filter)
    .filter((plan) => `${plan.title} ${plan.summary} ${plan.details.organization ?? ""} ${plan.details.programme ?? ""} ${plan.details.department ?? ""}`.toLocaleLowerCase("tr-TR").includes(search.toLocaleLowerCase("tr-TR")))
    .sort((a, b) => a.startDate.localeCompare(b.startDate)), [plans, filter, search])
  const selectedPlan = plans.find((plan) => plan.id === detailId) ?? null
  const activeCount = plans.filter((plan) => plan.status === "active").length
  const dueSoonCount = plans.reduce((count, plan) => count + plan.tasks.filter((task) => task.status !== "done").length, 0)

  const openCreate = (templateId: string | null = null) => {
    setEditingPlan(null)
    setInitialTemplateId(templateId)
    setFormOpen(true)
  }
  const openEdit = (plan: ProgramPlan) => {
    setEditingPlan(plan)
    setFormOpen(true)
  }
  const save = async (draft: Omit<ProgramPlan, "id" | "createdAt" | "updatedAt">) => {
    if (editingPlan) {
      await updatePlan(editingPlan.id, draft)
    } else {
      const created = await addPlan(draft)
      setDetailId(created.id)
      setDetailOpen(true)
    }
    setFormOpen(false)
  }
  const handlePlanUpdate = async (id: string, changes: Partial<Omit<ProgramPlan, "id" | "createdAt">>) => {
    try { await updatePlan(id, changes) } catch { /* The shared cloud-error banner explains the failure. */ }
  }
  const remove = async (plan: ProgramPlan) => {
    if (!window.confirm(`“${plan.title}” planı hesabından kalıcı olarak silinsin mi?`)) return
    try {
      await deletePlan(plan.id)
      if (detailId === plan.id) setDetailOpen(false)
    } catch { /* The shared cloud-error banner explains the failure. */ }
  }
  const useTemplate = (templateId: string) => {
    const template = availableTemplates.find((item) => item.id === templateId)
    if (!template) return
    setShowTemplates(false)
    openCreate(template.id)
  }

  return (
    <div className="crm-page plans-page">
      <div className="crm-page-heading">
        <div>
          <p className="crm-eyebrow">PLANLAMA MASASI</p>
          <h1 className="crm-display-title">Planlar, tek bir yerde.</h1>
          <p className="crm-lede">Kohortları, stajları, tezleri ve kişisel projeleri aynı takvimde görün.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => setShowTemplates((open) => !open)}><Layers3 className="mr-2 h-4 w-4" />Şablonlar</Button>
          <Button type="button" onClick={() => openCreate()}><Plus className="mr-2 h-4 w-4" />Yeni plan</Button>
        </div>
      </div>

      <div className="crm-local-note"><span className="crm-local-dot" /> Planlar yalnızca giriş yaptığın Supabase hesabına kaydedilir; başka hesaplar bu kayıtları göremez.</div>

      {showTemplates && (
        <section className="crm-template-shelf" aria-label="Plan şablonları">
          <div className="crm-section-heading"><div><p className="crm-eyebrow">BAŞLANGIÇ NOKTALARI</p><h2>Bir şablondan başla</h2></div><Button type="button" size="sm" variant="ghost" onClick={() => setShowTemplates(false)}>Kapat</Button></div>
          <div className="crm-template-grid">
            {availableTemplates.map((template) => {
              const Icon = kindIcons[template.kind]
              return <article key={template.id} className="crm-template-card">
                <div className="crm-template-icon"><Icon size={18} /></div>
                <div className="min-w-0 flex-1"><span className="crm-eyebrow">{planKindLabels[template.kind]}</span><h3>{template.name}</h3><p>{template.description}</p></div>
                {template.custom ? <Button type="button" size="sm" variant="ghost" aria-label={`${template.name} şablonunu sil`} onClick={() => { if (window.confirm(`“${template.name}” şablonu silinsin mi?`)) void deletePlanTemplate(template.id).catch(() => undefined) }}><Trash2 size={15} /></Button> : null}
                <Button type="button" size="sm" variant="secondary" onClick={() => useTemplate(template.id)}>Kullan</Button>
              </article>
            })}
          </div>
        </section>
      )}

      <div className="crm-plan-summary">
        <div><span>Toplam plan</span><strong>{plans.length}</strong></div>
        <div><span>Devam eden</span><strong>{activeCount}</strong></div>
        <div><span>Açık plan görevleri</span><strong>{dueSoonCount}</strong></div>
      </div>

      <div className="crm-plan-toolbar">
        <div className="crm-filter-list" role="group" aria-label="Plan türüne göre filtrele">
          {filters.map((item) => <button type="button" key={item.value} onClick={() => setFilter(item.value)} className={filter === item.value ? "crm-filter active" : "crm-filter"}>{item.label}{item.value === "all" ? <span>{plans.length}</span> : <span>{plans.filter((plan) => plan.kind === item.value).length}</span>}</button>)}
        </div>
        <label className="crm-search"><Search size={16} /><span className="sr-only">Plan ara</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Plan ara" /></label>
      </div>

      {visiblePlans.length ? (
        <div className="crm-plan-grid">
          {visiblePlans.map((plan) => {
            const Icon = kindIcons[plan.kind]
            const next = nextMilestone(plan)
            const completedTasks = plan.tasks.filter((task) => task.status === "done").length
            const completion = plan.tasks.length ? Math.round((completedTasks / plan.tasks.length) * 100) : 0
            return <article className="crm-plan-card" key={plan.id}>
              <button type="button" className="crm-plan-card-main" onClick={() => { setDetailId(plan.id); setDetailOpen(true) }}>
                <div className="crm-plan-card-top"><span className="crm-plan-icon"><Icon size={18} /></span><span className={`crm-status crm-status-${plan.status}`}>{planStatusLabels[plan.status]}</span></div>
                <span className="crm-eyebrow">{planKindLabels[plan.kind]}</span>
                <h2>{plan.title}</h2>
                <p className="crm-plan-summary-text">{plan.summary || "Henüz kısa bir amaç notu eklenmedi."}</p>
                <div className="crm-plan-dates"><CalendarDays size={15} />{dateLabel(plan.startDate)}<span>—</span>{dateLabel(plan.endDate)}</div>
                {plan.kind === "cohort" && <div className="crm-plan-cohort-meta">{plan.details.programme || "Program"}{plan.details.applications !== undefined ? ` · ${plan.details.applications} başvuru` : ""}{plan.details.mentees !== undefined ? ` · ${plan.details.mentees} mentee` : ""}</div>}
                {next && <div className="crm-next-milestone"><span>Sonraki adım</span><strong>{next.label}</strong><small>{dateLabel(next.date)}</small></div>}
                <div className="crm-plan-progress"><div className="crm-plan-progress-label"><span>Görev ilerlemesi</span><span>{completedTasks}/{plan.tasks.length}</span></div><div className="crm-progress-track"><span style={{ width: `${completion}%` }} /></div></div>
                <span className="crm-card-open">Planı aç <ChevronRight size={15} /></span>
              </button>
              <div className="crm-plan-card-actions"><Button type="button" variant="ghost" size="sm" onClick={() => openEdit(plan)}><Pencil className="mr-1 h-3.5 w-3.5" />Düzenle</Button><Button type="button" variant="ghost" size="sm" onClick={() => void remove(plan)} aria-label={`${plan.title} planını sil`}><Trash2 className="mr-1 h-3.5 w-3.5" />Sil</Button></div>
            </article>
          })}
        </div>
      ) : (
        <section className="crm-empty-state">
          <div className="crm-empty-mark"><CalendarDays size={24} /></div>
          <p className="crm-eyebrow">PLANLARINIZ İÇİN BİR YER</p>
          <h2>{plans.length === 0 ? "İlk planını oluştur." : "Bu filtrede plan yok."}</h2>
          <p>{plans.length === 0 ? "Kohort, staj, tez veya kişisel bir çalışma seç; fazlar ve hedefler için hazır bir başlangıç planı gelsin." : "Başka bir tür seçebilir veya aramayı temizleyebilirsin."}</p>
          <Button type="button" onClick={() => openCreate()}><Plus className="mr-2 h-4 w-4" />Yeni plan</Button>
        </section>
      )}

      <PlanFormDialog open={formOpen} onOpenChange={setFormOpen} templates={planTemplates} initialTemplateId={initialTemplateId} plan={editingPlan} onSave={save} />
      <PlanDetailsDialog
        plan={selectedPlan}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onUpdate={handlePlanUpdate}
        onSaveTemplate={(plan, name) => savePlanTemplate(plan, name)}
      />
    </div>
  )
}
