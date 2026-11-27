export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

type TableDefinition<Row, Insert, Update = Partial<Insert>> = {
  Row: Row
  Insert: Insert
  Update: Update
  Relationships: []
}

type Timestamped = { id: string; user_id: string; created_at: string; updated_at: string }

type ApplicationRow = Timestamped & {
  company_name: string
  position: string
  job_description: string
  application_date: string
  status: "Beklemede" | "Red" | "Kabul"
  notes: string
}

type CommunityTaskRow = Timestamped & {
  community_name: string
  title: string
  weekly_tasks: string
  notes: string
  reminder_date: string
}

type ProjectRow = Timestamped & {
  project_name: string
  subject: string
  post_description: string
  blog_title: string
  blog_subject: string
  share_date: string
  design_status: "Yapıldı" | "Yapılmadı"
}

type CourseRow = Timestamped & {
  course_name: string
  instructor: string
  resource: string
  description: string
  midterm_date: string | null
  final_date: string | null
}

type PlanRow = Timestamped & {
  kind: "cohort" | "internship" | "thesis" | "personal_project" | "other"
  title: string
  summary: string
  status: "planning" | "active" | "paused" | "completed"
  start_date: string
  end_date: string
  details: Json
  phases: Json
  targets: Json
  tasks: Json
}

type PlanTemplateRow = Timestamped & {
  name: string
  kind: PlanRow["kind"]
  description: string
  duration_days: number
  custom: boolean
  phases: Json
  targets: Json
  tasks: Json
}

type JournalEntryRow = Timestamped & {
  entry_date: string
  title: string
  body: string
  tags: string[]
  plan_id: string | null
}

type SessionLogReminderSettingsRow = Timestamped & {
  plan_id: string
  enabled: boolean
  missing_after_hours: number
  repeat_interval_hours: number
  max_attempts: number
}

type SessionLogReminderAttemptRow = Timestamped & {
  plan_id: string
  missing_item_id: string
  missing_item_kind: "session_log" | "pair"
  recipient_email: string
  attempt_number: number
  status: "pending" | "sent" | "failed" | "cancelled"
  scheduled_for: string
  attempted_at: string | null
  next_attempt_at: string | null
  provider_message_id: string | null
  error_message: string | null
}

type InsertRow<Row> = Omit<Row, "id" | "created_at" | "updated_at"> & {
  id?: string
  created_at?: string
  updated_at?: string
}

type UpdateRow<Row> = Partial<Omit<Row, "id" | "user_id" | "created_at">>

export interface Database {
  public: {
    Tables: {
      applications: TableDefinition<ApplicationRow, InsertRow<ApplicationRow>, UpdateRow<ApplicationRow>>
      community_tasks: TableDefinition<CommunityTaskRow, InsertRow<CommunityTaskRow>, UpdateRow<CommunityTaskRow>>
      projects: TableDefinition<ProjectRow, InsertRow<ProjectRow>, UpdateRow<ProjectRow>>
      courses: TableDefinition<CourseRow, InsertRow<CourseRow>, UpdateRow<CourseRow>>
      plans: TableDefinition<PlanRow, InsertRow<PlanRow>, UpdateRow<PlanRow>>
      plan_templates: TableDefinition<PlanTemplateRow, InsertRow<PlanTemplateRow>, UpdateRow<PlanTemplateRow>>
      journal_entries: TableDefinition<JournalEntryRow, InsertRow<JournalEntryRow>, UpdateRow<JournalEntryRow>>
      session_log_reminder_settings: TableDefinition<SessionLogReminderSettingsRow, InsertRow<SessionLogReminderSettingsRow>, UpdateRow<SessionLogReminderSettingsRow>>
      session_log_reminder_attempts: TableDefinition<SessionLogReminderAttemptRow, InsertRow<SessionLogReminderAttemptRow>, UpdateRow<SessionLogReminderAttemptRow>>
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

export type TableName = keyof Database["public"]["Tables"]
export type TableRow<T extends TableName> = Database["public"]["Tables"][T]["Row"]
