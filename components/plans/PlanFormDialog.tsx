"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { addDays, builtInTemplates, createPlanDraft, defaultPlanDates, internshipStageLabels, planKindLabels } from "@/lib/planning/templates"
import type { InternshipStage, PlanKind, PlanStatus, PlanTemplate, ProgramPlan } from "@/lib/planning/types"

type PlanDraft = Omit<ProgramPlan, "id" | "createdAt" | "updatedAt">

interface PlanFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  templates: PlanTemplate[]
  initialTemplateId?: string | null
  plan?: ProgramPlan | null
  onSave: (plan: PlanDraft) => void | Promise<void>
}

interface PlanFormState {
  kind: PlanKind
  title: string
  summary: string
  status: PlanStatus
  startDate: string
  endDate: string
  templateId: string
  programme: string
  internshipStage: InternshipStage
  applications: string
  mentees: string
  mentors: string
  organization: string
  role: string
  field: string
  supervisor: string
  department: string
  researchQuestion: string
}

function emptyForm(kind: PlanKind = "cohort"): PlanFormState {
  const dates = defaultPlanDates(kind)
  const template = builtInTemplates.find((item) => item.kind === kind) ?? builtInTemplates[0]
  return {
    kind,
    title: "",
    summary: "",
    status: "planning",
    startDate: dates.startDate,
    endDate: dates.endDate,
    templateId: template.id,
    programme: kind === "cohort" ? "MentiGuide" : "",
    internshipStage: "exploring",
    applications: "",
    mentees: "",
    mentors: "",
    organization: "",
    role: "",
    field: "",
    supervisor: "",
    department: "",
    researchQuestion: "",
  }
}

function toForm(plan: ProgramPlan): PlanFormState {
  return {
    ...emptyForm(plan.kind),
    title: plan.title,
    summary: plan.summary,
    status: plan.status,
    startDate: plan.startDate,
    endDate: plan.endDate,
    programme: plan.details.programme ?? "",
    internshipStage: plan.details.internshipStage ?? "exploring",
    applications: plan.details.applications?.toString() ?? "",
    mentees: plan.details.mentees?.toString() ?? "",
    mentors: plan.details.mentors?.toString() ?? "",
    organization: plan.details.organization ?? "",
    role: plan.details.role ?? "",
    field: plan.details.field ?? "",
    supervisor: plan.details.supervisor ?? "",
    department: plan.details.department ?? "",
    researchQuestion: plan.details.researchQuestion ?? "",
  }
}

function optionalNumber(value: string): number | undefined {
  if (value.trim() === "") return undefined
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : undefined
}

export function PlanFormDialog({ open, onOpenChange, templates, initialTemplateId, plan, onSave }: PlanFormDialogProps) {
  const allTemplates = useMemo(() => [...builtInTemplates, ...templates.filter((item) => item.custom)], [templates])
  const [form, setForm] = useState<PlanFormState>(() => emptyForm())
  const [error, setError] = useState("")

  useEffect(() => {
    if (!open) return
    setError("")
    if (plan) {
      setForm(toForm(plan))
      return
    }
    const selectedTemplate = allTemplates.find((item) => item.id === initialTemplateId)
    const kind = selectedTemplate?.kind ?? "cohort"
    const initial = emptyForm(kind)
    setForm(selectedTemplate ? { ...initial, templateId: selectedTemplate.id, endDate: addDays(initial.startDate, selectedTemplate.durationDays) } : initial)
  }, [open, plan, initialTemplateId, allTemplates])

  const currentTemplate = allTemplates.find((item) => item.id === form.templateId && item.kind === form.kind)
    ?? allTemplates.find((item) => item.kind === form.kind)
    ?? builtInTemplates[0]

  const set = <K extends keyof PlanFormState>(key: K, value: PlanFormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const changeKind = (kind: PlanKind) => {
    const nextTemplate = allTemplates.find((item) => item.kind === kind) ?? builtInTemplates.find((item) => item.kind === kind) ?? builtInTemplates[0]
    const dates = defaultPlanDates(kind)
    setForm((current) => ({ ...emptyForm(kind), title: current.title, summary: current.summary, templateId: nextTemplate.id, ...dates }))
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")
    if (!form.title.trim()) {
      setError("Plan adı gerekli.")
      return
    }
    if (form.endDate < form.startDate) {
      setError("Bitiş tarihi başlangıç tarihinden önce olamaz.")
      return
    }
    if ([form.applications, form.mentees, form.mentors].some((value) => value && optionalNumber(value) === undefined)) {
      setError("Katılımcı sayıları sıfır veya daha büyük tam sayılar olmalı.")
      return
    }

    const details = form.kind === "cohort"
      ? {
          programme: form.programme || "Diğer",
          applications: optionalNumber(form.applications),
          mentees: optionalNumber(form.mentees),
          mentors: optionalNumber(form.mentors),
        }
      : form.kind === "internship"
        ? { organization: form.organization, role: form.role, field: form.field, supervisor: form.supervisor, internshipStage: form.internshipStage }
        : form.kind === "thesis"
          ? { department: form.department, supervisor: form.supervisor, researchQuestion: form.researchQuestion }
          : { field: form.field }

    try {
      if (plan) {
        await onSave({
        kind: form.kind,
        title: form.title.trim(),
        summary: form.summary.trim(),
        status: form.status,
        startDate: form.startDate,
        endDate: form.endDate,
        details,
        phases: plan.phases,
        targets: plan.targets,
        tasks: plan.tasks,
        })
        return
      }

      const draft = createPlanDraft(currentTemplate, {
        title: form.title,
        summary: form.summary,
        startDate: form.startDate,
        endDate: form.endDate,
        details,
      })
      await onSave({ ...draft, status: form.status })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Plan kaydedilemedi.")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{plan ? "Planı düzenle" : "Yeni plan oluştur"}</DialogTitle>
          <DialogDescription>
            Özel planın hesabına kaydedilir. Faz tarihleri planın genel tarih aralığından bağımsızdır ve ayrıca düzenlenebilir.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="plan-kind">Plan türü</Label>
              <select id="plan-kind" className="crm-field" value={form.kind} onChange={(event) => changeKind(event.target.value as PlanKind)} disabled={Boolean(plan)}>
                {Object.entries(planKindLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="plan-title">Plan adı</Label>
              <Input id="plan-title" autoFocus value={form.title} onChange={(event) => set("title", event.target.value)} placeholder={form.kind === "thesis" ? "Örn. Eğitimde erişilebilirlik" : "Örn. Sonbahar kohortu"} required />
            </div>
          </div>

          {!plan && (
            <div className="space-y-2">
              <Label htmlFor="plan-template">Başlangıç şablonu</Label>
              <select
                id="plan-template"
                className="crm-field"
                value={currentTemplate.id}
                onChange={(event) => {
                  const selected = allTemplates.find((item) => item.id === event.target.value)
                  if (!selected) return
                  setForm((current) => ({ ...current, templateId: selected.id, endDate: addDays(current.startDate, selected.durationDays) }))
                }}
              >
                {allTemplates.filter((item) => item.kind === form.kind).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
              <p className="text-xs text-muted-foreground">{currentTemplate.description}</p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="plan-summary">Amaç / kısa not</Label>
            <Textarea id="plan-summary" value={form.summary} onChange={(event) => set("summary", event.target.value)} rows={2} placeholder="Bu planın sonunda neyi tamamlamak istiyorsun?" />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2"><Label htmlFor="plan-start">Genel başlangıç</Label><Input id="plan-start" type="date" value={form.startDate} onChange={(event) => set("startDate", event.target.value)} required /></div>
            <div className="space-y-2"><Label htmlFor="plan-end">Genel bitiş</Label><Input id="plan-end" type="date" value={form.endDate} onChange={(event) => set("endDate", event.target.value)} required /></div>
            <div className="space-y-2">
              <Label htmlFor="plan-status">Durum</Label>
              <select id="plan-status" className="crm-field" value={form.status} onChange={(event) => set("status", event.target.value as PlanStatus)}>
                <option value="planning">Planlanıyor</option><option value="active">Devam ediyor</option><option value="paused">Beklemede</option><option value="completed">Tamamlandı</option>
              </select>
            </div>
          </div>

          {form.kind === "cohort" && (
            <section className="rounded-xl border border-border/70 bg-muted/30 p-4">
              <h3 className="mb-3 text-sm font-semibold">Kohort özeti</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="programme">Program</Label><select id="programme" className="crm-field" value={form.programme} onChange={(event) => set("programme", event.target.value)}><option>MentiGuide</option><option>Meslek Pusula</option><option>Diğer</option></select></div>
                <div className="space-y-2"><Label htmlFor="applications-count">Başvuru sayısı</Label><Input id="applications-count" type="number" min="0" step="1" value={form.applications} onChange={(event) => set("applications", event.target.value)} placeholder="100" /></div>
                <div className="space-y-2"><Label htmlFor="mentees-count">Hedef mentee</Label><Input id="mentees-count" type="number" min="0" step="1" value={form.mentees} onChange={(event) => set("mentees", event.target.value)} placeholder="35" /></div>
                <div className="space-y-2"><Label htmlFor="mentors-count">Mentor</Label><Input id="mentors-count" type="number" min="0" step="1" value={form.mentors} onChange={(event) => set("mentors", event.target.value)} placeholder="25" /></div>
              </div>
            </section>
          )}

          {form.kind === "internship" && (
            <section className="rounded-xl border border-border/70 bg-muted/30 p-4">
              <h3 className="mb-3 text-sm font-semibold">Staj ayrıntıları</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="organization">Kurum</Label><Input id="organization" value={form.organization} onChange={(event) => set("organization", event.target.value)} placeholder="Şirket / kurum adı" /></div>
                <div className="space-y-2"><Label htmlFor="role">Rol</Label><Input id="role" value={form.role} onChange={(event) => set("role", event.target.value)} placeholder="Örn. Ürün araştırması" /></div>
                <div className="space-y-2"><Label htmlFor="internship-field">Alan</Label><Input id="internship-field" value={form.field} onChange={(event) => set("field", event.target.value)} placeholder="Örn. Tasarım" /></div>
                <div className="space-y-2"><Label htmlFor="internship-supervisor">Danışman / irtibat</Label><Input id="internship-supervisor" value={form.supervisor} onChange={(event) => set("supervisor", event.target.value)} /></div>
                <div className="space-y-2 sm:col-span-2"><Label htmlFor="internship-stage">Başvuru / staj aşaması</Label><select id="internship-stage" className="crm-field" value={form.internshipStage} onChange={(event) => set("internshipStage", event.target.value as InternshipStage)}>{Object.entries(internshipStageLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
              </div>
            </section>
          )}

          {form.kind === "thesis" && (
            <section className="rounded-xl border border-border/70 bg-muted/30 p-4">
              <h3 className="mb-3 text-sm font-semibold">Tez ayrıntıları</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="department">Program / bölüm</Label><Input id="department" value={form.department} onChange={(event) => set("department", event.target.value)} /></div>
                <div className="space-y-2"><Label htmlFor="thesis-supervisor">Danışman</Label><Input id="thesis-supervisor" value={form.supervisor} onChange={(event) => set("supervisor", event.target.value)} /></div>
                <div className="space-y-2 sm:col-span-2"><Label htmlFor="research-question">Araştırma sorusu / not</Label><Textarea id="research-question" rows={2} value={form.researchQuestion} onChange={(event) => set("researchQuestion", event.target.value)} /></div>
              </div>
            </section>
          )}

          {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
          <div className="flex justify-end gap-2 border-t border-border/70 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Vazgeç</Button>
            <Button type="submit">{plan ? "Değişiklikleri kaydet" : "Planı oluştur"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
