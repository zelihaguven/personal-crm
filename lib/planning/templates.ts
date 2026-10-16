import type { PlanKind, PlanPhase, PlanTemplate, ProgramPlan } from "@/lib/planning/types"

export const builtInTemplates: PlanTemplate[] = [
  {
    id: "cohort-two-week",
    name: "Meslek Pusula · 2 hafta",
    kind: "cohort",
    description: "Başvuru, eşleşme, kick-off, oturumlar ve kapanış için kısa kohort planı.",
    durationDays: 14,
    custom: false,
    phases: [
      { name: "Başvurular", startOffsetDays: -30, endOffsetDays: -7 },
      { name: "Eşleşme", startOffsetDays: -6, endOffsetDays: -1 },
      { name: "Kick-off", startOffsetDays: 0, endOffsetDays: 0 },
      { name: "Oturumlar", startOffsetDays: 1, endOffsetDays: 12 },
      { name: "Ara değerlendirme", startOffsetDays: 7, endOffsetDays: 7 },
      { name: "Kapanış", startOffsetDays: 13, endOffsetDays: 14 },
      { name: "Rapor", startOffsetDays: 15, endOffsetDays: 21 },
    ],
    targets: [
      { name: "Eşleşme başına oturum", target: 4, unit: "oturum / eşleşme", dayOffset: 13, phaseIndex: 3 },
      { name: "Anket yanıt oranı", target: 80, unit: "%", dayOffset: 14, phaseIndex: 6 },
    ],
    tasks: [
      { title: "Mentor ve mentee listesini doğrula", dayOffset: -7, phaseIndex: 0 },
      { title: "Eşleşmeleri gözden geçir", dayOffset: -2, phaseIndex: 1 },
      { title: "Kapanış notlarını topla", dayOffset: 14, phaseIndex: 5 },
    ],
  },
  {
    id: "internship-journey",
    name: "Staj yolculuğu",
    kind: "internship",
    description: "Başvurudan kapanış değerlendirmesine kadar staj kilometre taşları.",
    durationDays: 90,
    custom: false,
    phases: [
      { name: "Başvuru hazırlığı", startOffsetDays: -45, endOffsetDays: -30 },
      { name: "Görüşmeler", startOffsetDays: -29, endOffsetDays: -10 },
      { name: "Teklif ve karar", startOffsetDays: -9, endOffsetDays: -1 },
      { name: "Onboarding", startOffsetDays: 0, endOffsetDays: 5 },
      { name: "Çalışma planı", startOffsetDays: 6, endOffsetDays: 12 },
      { name: "Staj dönemi", startOffsetDays: 13, endOffsetDays: 75 },
      { name: "Değerlendirme", startOffsetDays: 76, endOffsetDays: 85 },
      { name: "Kapanış", startOffsetDays: 86, endOffsetDays: 90 },
    ],
    targets: [{ name: "Teslim edilecek çalışma", target: 3, unit: "teslim", dayOffset: 75, phaseIndex: 5 }],
    tasks: [
      { title: "CV ve başvuru belgelerini hazırla", dayOffset: -35, phaseIndex: 0 },
      { title: "İlk hafta hedeflerini netleştir", dayOffset: 5, phaseIndex: 3 },
      { title: "Ara değerlendirme iste", dayOffset: 45, phaseIndex: 5 },
    ],
  },
  {
    id: "thesis-roadmap",
    name: "Tez yol haritası",
    kind: "thesis",
    description: "Konu seçiminden savunmaya uzanan araştırma ve yazım aşamaları.",
    durationDays: 180,
    custom: false,
    phases: [
      { name: "Konu ve soru", startOffsetDays: 0, endOffsetDays: 10 },
      { name: "Öneri", startOffsetDays: 11, endOffsetDays: 25 },
      { name: "Literatür taraması", startOffsetDays: 20, endOffsetDays: 55 },
      { name: "Yöntem", startOffsetDays: 50, endOffsetDays: 75 },
      { name: "Araştırma / veri", startOffsetDays: 76, endOffsetDays: 125 },
      { name: "Analiz", startOffsetDays: 120, endOffsetDays: 145 },
      { name: "Taslak ve revizyon", startOffsetDays: 140, endOffsetDays: 172 },
      { name: "Savunma", startOffsetDays: 173, endOffsetDays: 180 },
    ],
    targets: [{ name: "Literatür kaynağı", target: 20, unit: "kaynak", dayOffset: 55, phaseIndex: 2 }],
    tasks: [
      { title: "Araştırma sorusunu danışmanla netleştir", dayOffset: 10, phaseIndex: 0 },
      { title: "Literatür notlarını düzenle", dayOffset: 45, phaseIndex: 2 },
      { title: "Yöntem taslağını gözden geçir", dayOffset: 75, phaseIndex: 3 },
    ],
  },
  {
    id: "personal-project",
    name: "Kişisel proje planı",
    kind: "personal_project",
    description: "Kapsam, üretim, gözden geçirme ve paylaşım için esnek plan.",
    durationDays: 30,
    custom: false,
    phases: [
      { name: "Kapsam", startOffsetDays: 0, endOffsetDays: 3 },
      { name: "Plan", startOffsetDays: 4, endOffsetDays: 7 },
      { name: "Üretim", startOffsetDays: 8, endOffsetDays: 23 },
      { name: "Gözden geçirme", startOffsetDays: 24, endOffsetDays: 28 },
      { name: "Paylaşım", startOffsetDays: 29, endOffsetDays: 30 },
    ],
    targets: [{ name: "Önemli teslim", target: 3, unit: "teslim", dayOffset: 23, phaseIndex: 2 }],
    tasks: [
      { title: "Başarı ölçütlerini yaz", dayOffset: 3, phaseIndex: 0 },
      { title: "İlk taslağı hazırla", dayOffset: 14, phaseIndex: 2 },
      { title: "Son kontrolü yap", dayOffset: 28, phaseIndex: 3 },
    ],
  },
  {
    id: "other-plan",
    name: "Esnek plan",
    kind: "other",
    description: "Diğer çalışmalar için sade, değiştirilebilir bir başlangıç planı.",
    durationDays: 30,
    custom: false,
    phases: [
      { name: "Tanımla", startOffsetDays: 0, endOffsetDays: 3 },
      { name: "Hazırla", startOffsetDays: 4, endOffsetDays: 8 },
      { name: "Uygula", startOffsetDays: 9, endOffsetDays: 24 },
      { name: "Gözden geçir", startOffsetDays: 25, endOffsetDays: 30 },
    ],
    targets: [],
    tasks: [{ title: "İlk sonraki adımı belirle", dayOffset: 3, phaseIndex: 0 }],
  },
]

export const planKindLabels: Record<PlanKind, string> = {
  cohort: "Kohort / program",
  internship: "Staj",
  thesis: "Tez",
  personal_project: "Kişisel proje",
  other: "Diğer",
}

export const planStatusLabels = {
  planning: "Planlanıyor",
  active: "Devam ediyor",
  paused: "Beklemede",
  completed: "Tamamlandı",
} as const

export const internshipStageLabels = {
  exploring: "Fırsat araştırılıyor",
  preparing: "Başvuru hazırlanıyor",
  applied: "Başvuruldu",
  interviewing: "Görüşme sürecinde",
  offer: "Teklif alındı",
  accepted: "Kabul edildi",
  onboarding: "İşe başlangıç",
  working: "Staj devam ediyor",
  completed: "Staj tamamlandı",
} as const

export const taskStatusLabels = {
  todo: "Yapılacak",
  doing: "Devam ediyor",
  done: "Tamamlandı",
} as const

export function addDays(date: string, amount: number): string {
  const [year, month, day] = date.split("-").map(Number)
  const result = new Date(Date.UTC(year, month - 1, day + amount))
  return result.toISOString().slice(0, 10)
}

export function daysBetween(from: string, to: string): number {
  const start = Date.parse(`${from}T00:00:00Z`)
  const end = Date.parse(`${to}T00:00:00Z`)
  return Math.round((end - start) / 86_400_000)
}

export function localDateISO(date = new Date()): string {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

export function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID()
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function defaultPlanDates(kind: PlanKind, today = localDateISO()) {
  const template = builtInTemplates.find((item) => item.kind === kind) ?? builtInTemplates[4]
  return { startDate: today, endDate: addDays(today, template.durationDays) }
}

export function sortPhasesChronologically(phases: PlanPhase[]): PlanPhase[] {
  return [...phases].sort((a, b) => a.startDate.localeCompare(b.startDate) || a.endDate.localeCompare(b.endDate))
}

export function createPlanDraft(
  template: PlanTemplate,
  input: { title: string; summary: string; startDate: string; endDate: string; details?: ProgramPlan["details"] },
): Omit<ProgramPlan, "id" | "createdAt" | "updatedAt"> {
  const phases: PlanPhase[] = template.phases.map((phase, index) => ({
    id: makeId(),
    name: phase.name,
    startDate: addDays(input.startDate, phase.startOffsetDays),
    endDate: addDays(input.startDate, phase.endOffsetDays),
  }))
  return {
    kind: template.kind,
    title: input.title.trim(),
    summary: input.summary.trim(),
    status: "planning",
    startDate: input.startDate,
    endDate: input.endDate,
    details: input.details ?? {},
    phases,
    targets: template.targets.map((target) => ({
      id: makeId(),
      name: target.name,
      target: target.target,
      unit: target.unit,
      date: addDays(input.startDate, target.dayOffset),
      owner: "",
      phaseId: phases[target.phaseIndex]?.id ?? phases[0]?.id ?? "",
    })),
    tasks: template.tasks.map((task) => ({
      id: makeId(),
      title: task.title,
      owner: "",
      dueDate: addDays(input.startDate, task.dayOffset),
      status: "todo",
      phaseId: phases[task.phaseIndex]?.id ?? phases[0]?.id ?? "",
    })),
  }
}

export function snapshotPlanAsTemplate(plan: ProgramPlan, name: string): PlanTemplate {
  const ordered = sortPhasesChronologically(plan.phases)
  const phaseIndex = new Map(ordered.map((phase, index) => [phase.id, index]))
  return {
    id: makeId(),
    name: name.trim(),
    kind: plan.kind,
    description: `Kaydedilen ${planKindLabels[plan.kind].toLocaleLowerCase("tr-TR")} plan yapısı.`,
    durationDays: Math.max(1, daysBetween(plan.startDate, plan.endDate)),
    custom: true,
    phases: ordered.map((phase) => ({
      name: phase.name,
      startOffsetDays: daysBetween(plan.startDate, phase.startDate),
      endOffsetDays: daysBetween(plan.startDate, phase.endDate),
    })),
    targets: plan.targets.map((target) => ({
      name: target.name,
      target: target.target,
      unit: target.unit,
      dayOffset: daysBetween(plan.startDate, target.date),
      phaseIndex: phaseIndex.get(target.phaseId) ?? 0,
    })),
    tasks: plan.tasks.map((task) => ({
      title: task.title,
      dayOffset: daysBetween(plan.startDate, task.dueDate),
      phaseIndex: phaseIndex.get(task.phaseId) ?? 0,
    })),
  }
}
