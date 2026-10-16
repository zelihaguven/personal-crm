export const planKinds = ["cohort", "internship", "thesis", "personal_project", "other"] as const
export type PlanKind = (typeof planKinds)[number]

export const planStatuses = ["planning", "active", "paused", "completed"] as const
export type PlanStatus = (typeof planStatuses)[number]

export const taskStatuses = ["todo", "doing", "done"] as const
export type PlanTaskStatus = (typeof taskStatuses)[number]
export const internshipStages = ["exploring", "preparing", "applied", "interviewing", "offer", "accepted", "onboarding", "working", "completed"] as const
export type InternshipStage = (typeof internshipStages)[number]

export interface PlanPhase {
  id: string
  name: string
  startDate: string
  endDate: string
}

export interface PlanTarget {
  id: string
  name: string
  target: number
  unit: string
  date: string
  owner: string
  phaseId: string
}

export interface PlanTask {
  id: string
  title: string
  owner: string
  dueDate: string
  status: PlanTaskStatus
  phaseId: string
}

export interface PlanDetails {
  programme?: string
  internshipStage?: InternshipStage
  applications?: number
  mentees?: number
  mentors?: number
  organization?: string
  role?: string
  field?: string
  supervisor?: string
  department?: string
  researchQuestion?: string
}

export interface ProgramPlan {
  id: string
  kind: PlanKind
  title: string
  summary: string
  status: PlanStatus
  startDate: string
  endDate: string
  createdAt: string
  updatedAt: string
  details: PlanDetails
  phases: PlanPhase[]
  targets: PlanTarget[]
  tasks: PlanTask[]
}

export interface PlanTemplatePhase {
  name: string
  startOffsetDays: number
  endOffsetDays: number
}

export interface PlanTemplateTarget {
  name: string
  target: number
  unit: string
  dayOffset: number
  phaseIndex: number
}

export interface PlanTemplateTask {
  title: string
  dayOffset: number
  phaseIndex: number
}

export interface PlanTemplate {
  id: string
  name: string
  kind: PlanKind
  description: string
  durationDays: number
  phases: PlanTemplatePhase[]
  targets: PlanTemplateTarget[]
  tasks: PlanTemplateTask[]
  custom: boolean
}
