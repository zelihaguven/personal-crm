"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { addDays, internshipStageLabels, makeId, planKindLabels, planStatusLabels, sortPhasesChronologically, taskStatusLabels } from "@/lib/planning/templates"
import type { PlanPhase, PlanTaskStatus, ProgramPlan } from "@/lib/planning/types"

interface PlanDetailsDialogProps {
  plan: ProgramPlan | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onUpdate: (id: string, changes: Partial<Omit<ProgramPlan, "id" | "createdAt">>) => void
  onSaveTemplate: (plan: ProgramPlan, name: string) => void | Promise<unknown>
}

function dateLabel(value: string): string {
  if (!value) return "Tarih belirlenmedi"
  const parsed = new Date(`${value}T12:00:00`)
  return Number.isNaN(parsed.getTime()) ? value : new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", year: "numeric" }).format(parsed)
}

function PhaseDateEditor({ phase, onSave }: { phase: PlanPhase; onSave: (phase: PlanPhase) => void }) {
  const [startDate, setStartDate] = useState(phase.startDate)
  const [endDate, setEndDate] = useState(phase.endDate)
  const [error, setError] = useState("")
  useEffect(() => {
    setStartDate(phase.startDate)
    setEndDate(phase.endDate)
    setError("")
  }, [phase.startDate, phase.endDate])
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (endDate < startDate) {
      setError("Fazın bitiş tarihi başlangıcından önce olamaz.")
      return
    }
    onSave({ ...phase, startDate, endDate })
    setError("")
  }
  return (
    <form onSubmit={submit} className="mt-3 grid gap-3 rounded-lg bg-background/80 p-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      <div className="space-y-1"><Label htmlFor={`phase-start-${phase.id}`}>Başlangıç</Label><Input id={`phase-start-${phase.id}`} type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} required /></div>
      <div className="space-y-1"><Label htmlFor={`phase-end-${phase.id}`}>Bitiş</Label><Input id={`phase-end-${phase.id}`} type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} required /></div>
      <Button type="submit" size="sm" variant="secondary">Tarihleri kaydet</Button>
      {error && <p role="alert" className="text-xs text-destructive sm:col-span-3">{error}</p>}
    </form>
  )
}

export function PlanDetailsDialog({ plan, open, onOpenChange, onUpdate, onSaveTemplate }: PlanDetailsDialogProps) {
  const [phaseName, setPhaseName] = useState("")
  const [phaseStart, setPhaseStart] = useState("")
  const [phaseEnd, setPhaseEnd] = useState("")
  const [targetName, setTargetName] = useState("")
  const [targetValue, setTargetValue] = useState("")
  const [targetUnit, setTargetUnit] = useState("")
  const [targetDate, setTargetDate] = useState("")
  const [targetOwner, setTargetOwner] = useState("")
  const [targetPhase, setTargetPhase] = useState("")
  const [editingTargetId, setEditingTargetId] = useState<string | null>(null)
  const [taskTitle, setTaskTitle] = useState("")
  const [taskDate, setTaskDate] = useState("")
  const [taskOwner, setTaskOwner] = useState("")
  const [taskPhase, setTaskPhase] = useState("")
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)
  const [templateName, setTemplateName] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    if (!plan || !open) return
    const firstPhase = sortPhasesChronologically(plan.phases)[0]
    setPhaseStart(plan.startDate)
    setPhaseEnd(plan.endDate)
    setTargetDate(plan.startDate)
    setTaskDate(plan.startDate)
    setTargetPhase(firstPhase?.id ?? "")
    setTaskPhase(firstPhase?.id ?? "")
    setPhaseName("")
    setTargetName("")
    setTargetValue("")
    setTargetUnit("")
    setTargetOwner("")
    setEditingTargetId(null)
    setTaskTitle("")
    setTaskOwner("")
    setEditingTaskId(null)
    setTemplateName("")
    setError("")
  }, [plan?.id, open])

  const phases = useMemo(() => plan ? sortPhasesChronologically(plan.phases) : [], [plan])
  if (!plan) return null

  const savePhase = (updated: PlanPhase) => onUpdate(plan.id, { phases: plan.phases.map((phase) => phase.id === updated.id ? updated : phase) })
  const addPhase = (event: FormEvent) => {
    event.preventDefault()
    if (!phaseName.trim()) return setError("Faz adı gerekli.")
    if (phaseEnd < phaseStart) return setError("Fazın bitiş tarihi başlangıcından önce olamaz.")
    onUpdate(plan.id, { phases: [...plan.phases, { id: makeId(), name: phaseName.trim(), startDate: phaseStart, endDate: phaseEnd }] })
    setPhaseName("")
    setError("")
  }
  const removePhase = (phaseId: string) => onUpdate(plan.id, {
    phases: plan.phases.filter((phase) => phase.id !== phaseId),
    targets: plan.targets.map((target) => target.phaseId === phaseId ? { ...target, phaseId: "" } : target),
    tasks: plan.tasks.map((task) => task.phaseId === phaseId ? { ...task, phaseId: "" } : task),
  })
  const addTarget = (event: FormEvent) => {
    event.preventDefault()
    const parsedTarget = Number(targetValue)
    if (!targetName.trim() || !Number.isFinite(parsedTarget) || parsedTarget < 0) return setError("Hedef adı ve sıfırdan büyük veya eşit bir sayı gerekli.")
    const values = { name: targetName.trim(), target: parsedTarget, unit: targetUnit.trim(), date: targetDate || plan.startDate, owner: targetOwner.trim(), phaseId: targetPhase }
    onUpdate(plan.id, { targets: editingTargetId
      ? plan.targets.map((target) => target.id === editingTargetId ? { ...target, ...values } : target)
      : [...plan.targets, { id: makeId(), ...values }] })
    setTargetName("")
    setTargetValue("")
    setTargetUnit("")
    setTargetOwner("")
    setEditingTargetId(null)
    setError("")
  }
  const addTask = (event: FormEvent) => {
    event.preventDefault()
    if (!taskTitle.trim()) return setError("Görev adı gerekli.")
    const values = { title: taskTitle.trim(), owner: taskOwner.trim(), dueDate: taskDate || plan.startDate, phaseId: taskPhase }
    onUpdate(plan.id, { tasks: editingTaskId
      ? plan.tasks.map((task) => task.id === editingTaskId ? { ...task, ...values } : task)
      : [...plan.tasks, { id: makeId(), ...values, status: "todo" }] })
    setTaskTitle("")
    setTaskOwner("")
    setEditingTaskId(null)
    setError("")
  }
  const editTarget = (target: ProgramPlan["targets"][number]) => {
    setEditingTargetId(target.id)
    setTargetName(target.name)
    setTargetValue(String(target.target))
    setTargetUnit(target.unit)
    setTargetDate(target.date)
    setTargetOwner(target.owner)
    setTargetPhase(target.phaseId)
    setError("")
  }
  const editTask = (task: ProgramPlan["tasks"][number]) => {
    setEditingTaskId(task.id)
    setTaskTitle(task.title)
    setTaskDate(task.dueDate)
    setTaskOwner(task.owner)
    setTaskPhase(task.phaseId)
    setError("")
  }
  const taskCounts = { done: plan.tasks.filter((task) => task.status === "done").length, total: plan.tasks.length }
  const saveTemplate = async () => {
    if (!templateName.trim()) return setError("Şablon adı gerekli.")
    try {
      await onSaveTemplate(plan, templateName)
      setTemplateName("")
      setError("Plan yapısı şablon olarak kaydedildi.")
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Şablon kaydedilemedi.")
    }
  }
  const detailRows = [
    ["Program", plan.details.programme],
    ["Başvuru / staj aşaması", plan.details.internshipStage ? internshipStageLabels[plan.details.internshipStage] : undefined],
    ["Başvuru", plan.details.applications?.toString()],
    ["Hedef mentee", plan.details.mentees?.toString()],
    ["Mentor", plan.details.mentors?.toString()],
    ["Kurum", plan.details.organization],
    ["Rol", plan.details.role],
    ["Alan", plan.details.field],
    ["Danışman", plan.details.supervisor],
    ["Program / bölüm", plan.details.department],
    ["Araştırma sorusu", plan.details.researchQuestion],
  ].filter((row) => row[1])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="crm-eyebrow">{planKindLabels[plan.kind]}</span>
            <span className={`crm-status crm-status-${plan.status}`}>{planStatusLabels[plan.status]}</span>
          </div>
          <DialogTitle className="font-serif text-2xl">{plan.title}</DialogTitle>
          <DialogDescription>{plan.summary || "Bu plan için kısa bir amaç notu ekleyebilirsin."}</DialogDescription>
          <p className="text-xs text-muted-foreground">{dateLabel(plan.startDate)} – {dateLabel(plan.endDate)} · {taskCounts.done}/{taskCounts.total} görev tamamlandı</p>
        </DialogHeader>

        <Tabs defaultValue="overview" className="mt-2">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Özet</TabsTrigger>
            <TabsTrigger value="timeline">Fazlar & hedefler</TabsTrigger>
            <TabsTrigger value="tasks">Görevler</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-5 pt-4">
            {detailRows.length > 0 ? (
              <dl className="grid gap-3 rounded-xl border border-border/70 bg-muted/20 p-4 sm:grid-cols-2">
                {detailRows.map(([label, value]) => <div key={label}><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 text-sm font-medium">{value}</dd></div>)}
              </dl>
            ) : <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">Bu plan türü için ek ayrıntı yok. Fazlar ve hedefler aşağıdaki sekmelerde düzenlenebilir.</p>}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="crm-stat"><span>Fazlar</span><strong>{plan.phases.length}</strong></div>
              <div className="crm-stat"><span>Hedefler</span><strong>{plan.targets.length}</strong></div>
              <div className="crm-stat"><span>Görevler</span><strong>{taskCounts.done}/{taskCounts.total}</strong></div>
            </div>
            <div className="rounded-xl border border-border/70 p-4">
              <h3 className="mb-3 font-semibold">Plan yapısını yeniden kullan</h3>
              <p className="mb-3 text-sm text-muted-foreground">Fazlar, hedefler ve görev başlıkları kaydedilir; kişisel cohort/plan kayıtları kopyalanmaz.</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input aria-label="Yeni şablon adı" value={templateName} onChange={(event) => setTemplateName(event.target.value)} placeholder="Şablon adı" />
                <Button type="button" variant="secondary" onClick={saveTemplate}>Şablon olarak kaydet</Button>
              </div>
            </div>
            {error && <p role="status" className="text-sm text-muted-foreground">{error}</p>}
          </TabsContent>

          <TabsContent value="timeline" className="space-y-6 pt-4">
            <div>
              <div className="mb-3 flex items-end justify-between gap-3"><div><h3 className="font-semibold">Faz takvimi</h3><p className="text-xs text-muted-foreground">Başlangıç tarihine göre sıralanır. Fazlar genel plan aralığından önce/sonra olabilir.</p></div></div>
              {phases.length ? <ol className="crm-phase-list">{phases.map((phase, index) => (
                <li key={phase.id} className="crm-phase-item">
                  <span className="crm-phase-index">{String(index + 1).padStart(2, "0")}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2"><div><h4 className="font-medium">{phase.name}</h4><p className="text-xs text-muted-foreground">{dateLabel(phase.startDate)} – {dateLabel(phase.endDate)}</p></div><Button type="button" size="sm" variant="ghost" onClick={() => removePhase(phase.id)} aria-label={`${phase.name} fazını sil`}>Sil</Button></div>
                    <PhaseDateEditor phase={phase} onSave={savePhase} />
                  </div>
                </li>
              ))}</ol> : <p className="text-sm text-muted-foreground">Henüz faz yok.</p>}
              <form onSubmit={addPhase} className="mt-4 grid gap-3 rounded-xl border border-border/70 bg-muted/20 p-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
                <div className="space-y-1"><Label htmlFor="phase-name">Yeni faz</Label><Input id="phase-name" value={phaseName} onChange={(event) => setPhaseName(event.target.value)} placeholder="Örn. Ara değerlendirme" required /></div>
                <div className="space-y-1"><Label htmlFor="phase-new-start">Başlangıç</Label><Input id="phase-new-start" type="date" value={phaseStart} onChange={(event) => setPhaseStart(event.target.value)} required /></div>
                <div className="space-y-1"><Label htmlFor="phase-new-end">Bitiş</Label><Input id="phase-new-end" type="date" value={phaseEnd} onChange={(event) => setPhaseEnd(event.target.value)} required /></div>
                <Button type="submit" variant="secondary">Faz ekle</Button>
              </form>
            </div>

            <div>
              <h3 className="mb-1 font-semibold">Ölçülebilir hedefler</h3>
              <p className="mb-3 text-xs text-muted-foreground">Kohortlar için oturum/anket hedefleri; staj ve tezlerde teslim veya araştırma hedefleri.</p>
              {plan.targets.length ? <div className="space-y-2">{plan.targets.map((target) => (
                <div key={target.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/70 px-3 py-2">
                  <div><p className="text-sm font-medium">{target.name}</p><p className="text-xs text-muted-foreground">Hedef: {target.target} {target.unit} · {dateLabel(target.date)}{target.owner ? ` · ${target.owner}` : ""}</p></div>
                  <div className="flex items-center gap-1"><span className="mr-1 text-xs text-muted-foreground">{phases.find((phase) => phase.id === target.phaseId)?.name ?? "Faz seçilmedi"}</span><Button type="button" variant="ghost" size="sm" onClick={() => editTarget(target)}>Düzenle</Button><Button type="button" variant="ghost" size="sm" onClick={() => { onUpdate(plan.id, { targets: plan.targets.filter((item) => item.id !== target.id) }); if (editingTargetId === target.id) setEditingTargetId(null) }}>Sil</Button></div>
                </div>
              ))}</div> : <p className="text-sm text-muted-foreground">Henüz hedef yok.</p>}
              <form onSubmit={addTarget} className="mt-4 grid gap-3 rounded-xl border border-border/70 bg-muted/20 p-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-1"><Label htmlFor="target-name">Hedef</Label><Input id="target-name" value={targetName} onChange={(event) => setTargetName(event.target.value)} placeholder="Örn. Eşleşme başına oturum" required /></div>
                <div className="space-y-1"><Label htmlFor="target-value">Sayı</Label><Input id="target-value" type="number" min="0" step="any" value={targetValue} onChange={(event) => setTargetValue(event.target.value)} required /></div>
                <div className="space-y-1"><Label htmlFor="target-unit">Birim</Label><Input id="target-unit" value={targetUnit} onChange={(event) => setTargetUnit(event.target.value)} placeholder="oturum / eşleşme, %" /></div>
                <div className="space-y-1"><Label htmlFor="target-date">Tarih</Label><Input id="target-date" type="date" value={targetDate} onChange={(event) => setTargetDate(event.target.value)} required /></div>
                <div className="space-y-1"><Label htmlFor="target-owner">Sorumlu</Label><Input id="target-owner" value={targetOwner} onChange={(event) => setTargetOwner(event.target.value)} placeholder="İsteğe bağlı" /></div>
                <div className="space-y-1"><Label htmlFor="target-phase">Faz</Label><select id="target-phase" className="crm-field" value={targetPhase} onChange={(event) => setTargetPhase(event.target.value)}><option value="">Faz seçilmedi</option>{phases.map((phase) => <option key={phase.id} value={phase.id}>{phase.name}</option>)}</select></div>
                <div className="flex gap-2 sm:col-span-2 lg:col-span-3"><Button type="submit" variant="secondary">{editingTargetId ? "Hedefi kaydet" : "Hedef ekle"}</Button>{editingTargetId && <Button type="button" variant="outline" onClick={() => { setEditingTargetId(null); setTargetName(""); setTargetValue(""); setTargetUnit(""); setTargetDate(plan.startDate); setTargetOwner(""); setTargetPhase(phases[0]?.id ?? "") }}>Vazgeç</Button>}</div>
              </form>
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </TabsContent>

          <TabsContent value="tasks" className="space-y-4 pt-4">
            <div className="grid gap-3 sm:grid-cols-3">
              {(["todo", "doing", "done"] as PlanTaskStatus[]).map((status) => {
                const tasks = plan.tasks.filter((task) => task.status === status)
                return <section key={status} className="crm-task-column">
                  <header><span>{taskStatusLabels[status]}</span><span className="crm-task-count">{tasks.length}</span></header>
                  <div className="space-y-2">{tasks.map((task) => (
                    <article key={task.id} className="crm-task-card">
                      <p className="text-sm font-medium">{task.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{dateLabel(task.dueDate)}{task.owner ? ` · ${task.owner}` : ""}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{phases.find((phase) => phase.id === task.phaseId)?.name ?? "Faz seçilmedi"}</p>
                      <div className="mt-2 flex items-center gap-1">
                        <select className="crm-field h-8 text-xs" aria-label={`${task.title} durumu`} value={task.status} onChange={(event) => onUpdate(plan.id, { tasks: plan.tasks.map((item) => item.id === task.id ? { ...item, status: event.target.value as PlanTaskStatus } : item) })}>
                          {Object.entries(taskStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                        </select>
                        <Button type="button" variant="ghost" size="sm" onClick={() => editTask(task)}>Düzenle</Button>
                        <Button type="button" variant="ghost" size="sm" onClick={() => { onUpdate(plan.id, { tasks: plan.tasks.filter((item) => item.id !== task.id) }); if (editingTaskId === task.id) setEditingTaskId(null) }}>Sil</Button>
                      </div>
                    </article>
                  ))}</div>
                </section>
              })}
            </div>
            <form onSubmit={addTask} className="grid gap-3 rounded-xl border border-border/70 bg-muted/20 p-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
              <div className="space-y-1"><Label htmlFor="task-title">{editingTaskId ? "Görevi düzenle" : "Yeni görev"}</Label><Input id="task-title" value={taskTitle} onChange={(event) => setTaskTitle(event.target.value)} placeholder="Sonraki adım" required /></div>
              <div className="space-y-1"><Label htmlFor="task-due">Son tarih</Label><Input id="task-due" type="date" value={taskDate} onChange={(event) => setTaskDate(event.target.value)} required /></div>
              <div className="space-y-1"><Label htmlFor="task-owner">Sorumlu</Label><Input id="task-owner" value={taskOwner} onChange={(event) => setTaskOwner(event.target.value)} placeholder="İsteğe bağlı" /></div>
              <div className="space-y-1"><Label htmlFor="task-phase">Faz</Label><select id="task-phase" className="crm-field" value={taskPhase} onChange={(event) => setTaskPhase(event.target.value)}><option value="">Faz seçilmedi</option>{phases.map((phase) => <option key={phase.id} value={phase.id}>{phase.name}</option>)}</select></div>
              <div className="flex gap-2 sm:col-span-2 lg:col-span-4"><Button type="submit">{editingTaskId ? "Görevi kaydet" : "Görev ekle"}</Button>{editingTaskId && <Button type="button" variant="outline" onClick={() => { setEditingTaskId(null); setTaskTitle(""); setTaskDate(plan.startDate); setTaskOwner(""); setTaskPhase(phases[0]?.id ?? "") }}>Vazgeç</Button>}</div>
            </form>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
