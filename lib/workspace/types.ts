import type { JournalEntry } from "@/lib/journal/types"
import type { PlanTemplate, ProgramPlan } from "@/lib/planning/types"

export interface Application {
  id: string
  companyName: string
  position: string
  jobDescription: string
  applicationDate: string
  status: "Beklemede" | "Red" | "Kabul"
  notes: string
  createdAt: string
  updatedAt: string
}

export interface CommunityTask {
  id: string
  communityName: string
  title: string
  weeklyTasks: string
  notes: string
  reminderDate: string
  createdAt: string
  updatedAt: string
}

export interface Project {
  id: string
  projectName: string
  subject: string
  postDescription: string
  blogTitle: string
  blogSubject: string
  shareDate: string
  designStatus: "Yapıldı" | "Yapılmadı"
  createdAt: string
  updatedAt: string
}

export interface Course {
  id: string
  courseName: string
  instructor: string
  resource: string
  description: string
  midtermDate: string
  finalDate: string
  createdAt: string
  updatedAt: string
}

export interface WorkspaceData {
  version: 1
  applications: Application[]
  communityTasks: CommunityTask[]
  projects: Project[]
  courses: Course[]
  plans: ProgramPlan[]
  planTemplates: PlanTemplate[]
  journalEntries: JournalEntry[]
}
