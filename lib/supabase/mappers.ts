import type { Application, CommunityTask, Course, Project } from "@/lib/workspace/types"
import type { PlanTemplate, ProgramPlan } from "@/lib/planning/types"
import type { JournalEntry } from "@/lib/journal/types"
import type { Database, Json } from "@/lib/supabase/database.types"

export type ApplicationRow = Database["public"]["Tables"]["applications"]["Row"]
export type CommunityTaskRow = Database["public"]["Tables"]["community_tasks"]["Row"]
export type ProjectRow = Database["public"]["Tables"]["projects"]["Row"]
export type CourseRow = Database["public"]["Tables"]["courses"]["Row"]
export type PlanRow = Database["public"]["Tables"]["plans"]["Row"]
export type PlanTemplateRow = Database["public"]["Tables"]["plan_templates"]["Row"]
export type JournalEntryRow = Database["public"]["Tables"]["journal_entries"]["Row"]

export const mapApplication = (row: ApplicationRow): Application => ({
  id: row.id, companyName: row.company_name, position: row.position, jobDescription: row.job_description,
  applicationDate: row.application_date, status: row.status, notes: row.notes, createdAt: row.created_at, updatedAt: row.updated_at,
})

export const mapCommunityTask = (row: CommunityTaskRow): CommunityTask => ({
  id: row.id, communityName: row.community_name, title: row.title, weeklyTasks: row.weekly_tasks,
  notes: row.notes, reminderDate: row.reminder_date, createdAt: row.created_at, updatedAt: row.updated_at,
})

export const mapProject = (row: ProjectRow): Project => ({
  id: row.id, projectName: row.project_name, subject: row.subject, postDescription: row.post_description,
  blogTitle: row.blog_title, blogSubject: row.blog_subject, shareDate: row.share_date,
  designStatus: row.design_status, createdAt: row.created_at, updatedAt: row.updated_at,
})

export const mapCourse = (row: CourseRow): Course => ({
  id: row.id, courseName: row.course_name, instructor: row.instructor, resource: row.resource,
  description: row.description, midtermDate: row.midterm_date ?? "", finalDate: row.final_date ?? "",
  createdAt: row.created_at, updatedAt: row.updated_at,
})

export const mapPlan = (row: PlanRow): ProgramPlan => ({
  id: row.id, kind: row.kind, title: row.title, summary: row.summary, status: row.status,
  startDate: row.start_date, endDate: row.end_date, createdAt: row.created_at, updatedAt: row.updated_at,
  details: row.details as unknown as ProgramPlan["details"], phases: row.phases as unknown as ProgramPlan["phases"],
  targets: row.targets as unknown as ProgramPlan["targets"], tasks: row.tasks as unknown as ProgramPlan["tasks"],
})

export const mapPlanTemplate = (row: PlanTemplateRow): PlanTemplate => ({
  id: row.id, name: row.name, kind: row.kind, description: row.description, durationDays: row.duration_days,
  custom: row.custom, phases: row.phases as unknown as PlanTemplate["phases"], targets: row.targets as unknown as PlanTemplate["targets"],
  tasks: row.tasks as unknown as PlanTemplate["tasks"],
})

export const mapJournalEntry = (row: JournalEntryRow): JournalEntry => ({
  id: row.id, userId: row.user_id, planId: row.plan_id, entryDate: row.entry_date, title: row.title,
  body: row.body, tags: row.tags, createdAt: row.created_at, updatedAt: row.updated_at,
})

export const toApplicationRow = (item: Omit<Application, "id" | "createdAt" | "updatedAt">, userId: string) => ({
  user_id: userId, company_name: item.companyName, position: item.position, job_description: item.jobDescription,
  application_date: item.applicationDate, status: item.status, notes: item.notes,
})

export const toCommunityTaskRow = (item: Omit<CommunityTask, "id" | "createdAt" | "updatedAt">, userId: string) => ({
  user_id: userId, community_name: item.communityName, title: item.title, weekly_tasks: item.weeklyTasks,
  notes: item.notes, reminder_date: item.reminderDate,
})

export const toProjectRow = (item: Omit<Project, "id" | "createdAt" | "updatedAt">, userId: string) => ({
  user_id: userId, project_name: item.projectName, subject: item.subject, post_description: item.postDescription,
  blog_title: item.blogTitle, blog_subject: item.blogSubject, share_date: item.shareDate, design_status: item.designStatus,
})

export const toCourseRow = (item: Omit<Course, "id" | "createdAt" | "updatedAt">, userId: string) => ({
  user_id: userId, course_name: item.courseName, instructor: item.instructor, resource: item.resource,
  description: item.description, midterm_date: item.midtermDate || null, final_date: item.finalDate || null,
})

export const toPlanRow = (item: Omit<ProgramPlan, "id" | "createdAt" | "updatedAt">, userId: string) => ({
  user_id: userId, kind: item.kind, title: item.title, summary: item.summary, status: item.status,
  start_date: item.startDate, end_date: item.endDate,
  details: item.details as unknown as Json, phases: item.phases as unknown as Json,
  targets: item.targets as unknown as Json, tasks: item.tasks as unknown as Json,
})

export const toPlanTemplateRow = (item: Omit<PlanTemplate, "id">, userId: string) => ({
  user_id: userId, name: item.name, kind: item.kind, description: item.description, duration_days: item.durationDays,
  custom: item.custom, phases: item.phases as unknown as Json, targets: item.targets as unknown as Json,
  tasks: item.tasks as unknown as Json,
})

export const toJournalEntryRow = (item: Omit<JournalEntry, "id" | "userId" | "createdAt" | "updatedAt">, userId: string) => ({
  user_id: userId, plan_id: item.planId, entry_date: item.entryDate, title: item.title,
  body: item.body, tags: item.tags,
})
