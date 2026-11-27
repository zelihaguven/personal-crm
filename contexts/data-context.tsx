"use client"

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { useAuth } from "@/contexts/auth-context"
import { snapshotPlanAsTemplate } from "@/lib/planning/templates"
import type { PlanTemplate, ProgramPlan } from "@/lib/planning/types"
import type { JournalEntry, JournalEntryDraft } from "@/lib/journal/types"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"
import {
  mapApplication, mapCommunityTask, mapCourse, mapJournalEntry, mapPlan, mapPlanTemplate, mapProject,
  toApplicationRow, toCommunityTaskRow, toCourseRow, toJournalEntryRow, toPlanRow, toPlanTemplateRow, toProjectRow,
} from "@/lib/supabase/mappers"
import { getSupabaseConfigStatus } from "@/lib/supabase/config"
import { workspaceJson } from "@/lib/storage/workspace"
import type { Application, CommunityTask, Course, Project, WorkspaceData } from "@/lib/workspace/types"

interface DataContextType extends WorkspaceData {
  isLoaded: boolean
  dataError: string | null
  reloadWorkspace: () => Promise<void>
  addApplication: (item: Omit<Application, "id" | "createdAt" | "updatedAt">) => Promise<void>
  updateApplication: (id: string, item: Omit<Application, "id" | "createdAt" | "updatedAt">) => Promise<void>
  deleteApplication: (id: string) => Promise<void>
  addCommunityTask: (item: Omit<CommunityTask, "id" | "createdAt" | "updatedAt">) => Promise<void>
  updateCommunityTask: (id: string, item: Omit<CommunityTask, "id" | "createdAt" | "updatedAt">) => Promise<void>
  deleteCommunityTask: (id: string) => Promise<void>
  addProject: (item: Omit<Project, "id" | "createdAt" | "updatedAt">) => Promise<void>
  updateProject: (id: string, item: Omit<Project, "id" | "createdAt" | "updatedAt">) => Promise<void>
  deleteProject: (id: string) => Promise<void>
  addCourse: (item: Omit<Course, "id" | "createdAt" | "updatedAt">) => Promise<void>
  updateCourse: (id: string, item: Omit<Course, "id" | "createdAt" | "updatedAt">) => Promise<void>
  deleteCourse: (id: string) => Promise<void>
  addPlan: (item: Omit<ProgramPlan, "id" | "createdAt" | "updatedAt">) => Promise<ProgramPlan>
  updatePlan: (id: string, changes: Partial<Omit<ProgramPlan, "id" | "createdAt">>) => Promise<void>
  deletePlan: (id: string) => Promise<void>
  savePlanTemplate: (plan: ProgramPlan, name: string) => Promise<PlanTemplate>
  deletePlanTemplate: (id: string) => Promise<void>
  addJournalEntry: (entry: JournalEntryDraft) => Promise<void>
  updateJournalEntry: (id: string, entry: JournalEntryDraft) => Promise<void>
  deleteJournalEntry: (id: string) => Promise<void>
  exportWorkspace: () => string
}

const emptyWorkspace: WorkspaceData = { version: 1, applications: [], communityTasks: [], projects: [], courses: [], plans: [], planTemplates: [], journalEntries: [] }
const DataContext = createContext<DataContextType | undefined>(undefined)

function errorText(cause: unknown, fallback: string): string {
  return cause instanceof Error && cause.message ? cause.message : fallback
}
function requireData<T>(data: T | null, message: string): T {
  if (data === null) throw new Error(message)
  return data
}

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const userId = user?.id
  const configStatus = getSupabaseConfigStatus()
  const client = useMemo(() => configStatus.configured ? createSupabaseBrowserClient() : null, [configStatus.configured])
  const [workspace, setWorkspace] = useState<WorkspaceData>(emptyWorkspace)
  const [isLoaded, setIsLoaded] = useState(false)
  const [dataError, setDataError] = useState<string | null>(null)

  const reloadWorkspace = async () => {
    if (!client || !userId) {
      setWorkspace(emptyWorkspace)
      setDataError(configStatus.message || "Giriş yapılmadı; özel kayıtlar yüklenmedi.")
      setIsLoaded(true)
      return
    }
    setIsLoaded(false)
    try {
      const [applications, communityTasks, projects, courses, plans, planTemplates, journalEntries] = await Promise.all([
        client.from("applications").select("*").order("application_date", { ascending: false }),
        client.from("community_tasks").select("*").order("reminder_date", { ascending: true }),
        client.from("projects").select("*").order("share_date", { ascending: true }),
        client.from("courses").select("*").order("course_name", { ascending: true }),
        client.from("plans").select("*").order("start_date", { ascending: true }),
        client.from("plan_templates").select("*").order("name", { ascending: true }),
        client.from("journal_entries").select("*").order("entry_date", { ascending: false }).order("created_at", { ascending: false }),
      ])
      const failure = [applications.error, communityTasks.error, projects.error, courses.error, plans.error, planTemplates.error, journalEntries.error].find(Boolean)
      if (failure) throw failure
      setWorkspace({
        version: 1,
        applications: (applications.data ?? []).map(mapApplication),
        communityTasks: (communityTasks.data ?? []).map(mapCommunityTask),
        projects: (projects.data ?? []).map(mapProject),
        courses: (courses.data ?? []).map(mapCourse),
        plans: (plans.data ?? []).map(mapPlan),
        planTemplates: (planTemplates.data ?? []).map(mapPlanTemplate),
        journalEntries: (journalEntries.data ?? []).map(mapJournalEntry),
      })
      setDataError(null)
    } catch (cause) {
      setDataError(errorText(cause, "Özel çalışma alanı yüklenemedi. Supabase şeması ve RLS ayarlarını kontrol et."))
    } finally {
      setIsLoaded(true)
    }
  }

  useEffect(() => { void reloadWorkspace() }, [client, userId])

  const runMutation = async <T,>(action: () => Promise<T>, fallback: string): Promise<T> => {
    setDataError(null)
    try {
      return await action()
    } catch (cause) {
      const message = errorText(cause, fallback)
      setDataError(message)
      throw cause instanceof Error ? cause : new Error(message)
    }
  }
  const requireSession = () => {
    if (!client || !userId) throw new Error("Özel kayıtlar için etkin bir Supabase oturumu gerekli.")
    return { client, userId }
  }

  const addApplication = (item: Omit<Application, "id" | "createdAt" | "updatedAt">) => runMutation(async () => {
    const { client, userId } = requireSession()
    const { data, error } = await client.from("applications").insert(toApplicationRow(item, userId)).select("*").single()
    if (error) throw error
    setWorkspace((current) => ({ ...current, applications: [mapApplication(requireData(data, "Başvuru kaydı dönmedi.")), ...current.applications] }))
  }, "Başvuru kaydedilemedi.")
  const updateApplication = (id: string, item: Omit<Application, "id" | "createdAt" | "updatedAt">) => runMutation(async () => {
    const { client, userId } = requireSession()
    const { user_id: _owner, ...values } = toApplicationRow(item, userId)
    const { data, error } = await client.from("applications").update(values).eq("id", id).select("*").single()
    if (error) throw error
    const saved = mapApplication(requireData(data, "Başvuru bulunamadı veya erişim izni yok."))
    setWorkspace((current) => ({ ...current, applications: current.applications.map((row) => row.id === id ? saved : row) }))
  }, "Başvuru güncellenemedi.")
  const deleteApplication = (id: string) => runMutation(async () => {
    const { client } = requireSession()
    const { error } = await client.from("applications").delete().eq("id", id)
    if (error) throw error
    setWorkspace((current) => ({ ...current, applications: current.applications.filter((row) => row.id !== id) }))
  }, "Başvuru silinemedi.")

  const addCommunityTask = (item: Omit<CommunityTask, "id" | "createdAt" | "updatedAt">) => runMutation(async () => {
    const { client, userId } = requireSession()
    const { data, error } = await client.from("community_tasks").insert(toCommunityTaskRow(item, userId)).select("*").single()
    if (error) throw error
    setWorkspace((current) => ({ ...current, communityTasks: [mapCommunityTask(requireData(data, "Topluluk görevi kaydı dönmedi.")), ...current.communityTasks] }))
  }, "Topluluk görevi kaydedilemedi.")
  const updateCommunityTask = (id: string, item: Omit<CommunityTask, "id" | "createdAt" | "updatedAt">) => runMutation(async () => {
    const { client, userId } = requireSession()
    const { user_id: _owner, ...values } = toCommunityTaskRow(item, userId)
    const { data, error } = await client.from("community_tasks").update(values).eq("id", id).select("*").single()
    if (error) throw error
    const saved = mapCommunityTask(requireData(data, "Topluluk görevi bulunamadı veya erişim izni yok."))
    setWorkspace((current) => ({ ...current, communityTasks: current.communityTasks.map((row) => row.id === id ? saved : row) }))
  }, "Topluluk görevi güncellenemedi.")
  const deleteCommunityTask = (id: string) => runMutation(async () => {
    const { client } = requireSession()
    const { error } = await client.from("community_tasks").delete().eq("id", id)
    if (error) throw error
    setWorkspace((current) => ({ ...current, communityTasks: current.communityTasks.filter((row) => row.id !== id) }))
  }, "Topluluk görevi silinemedi.")

  const addProject = (item: Omit<Project, "id" | "createdAt" | "updatedAt">) => runMutation(async () => {
    const { client, userId } = requireSession()
    const { data, error } = await client.from("projects").insert(toProjectRow(item, userId)).select("*").single()
    if (error) throw error
    setWorkspace((current) => ({ ...current, projects: [mapProject(requireData(data, "Proje kaydı dönmedi.")), ...current.projects] }))
  }, "Proje kaydedilemedi.")
  const updateProject = (id: string, item: Omit<Project, "id" | "createdAt" | "updatedAt">) => runMutation(async () => {
    const { client, userId } = requireSession()
    const { user_id: _owner, ...values } = toProjectRow(item, userId)
    const { data, error } = await client.from("projects").update(values).eq("id", id).select("*").single()
    if (error) throw error
    const saved = mapProject(requireData(data, "Proje bulunamadı veya erişim izni yok."))
    setWorkspace((current) => ({ ...current, projects: current.projects.map((row) => row.id === id ? saved : row) }))
  }, "Proje güncellenemedi.")
  const deleteProject = (id: string) => runMutation(async () => {
    const { client } = requireSession()
    const { error } = await client.from("projects").delete().eq("id", id)
    if (error) throw error
    setWorkspace((current) => ({ ...current, projects: current.projects.filter((row) => row.id !== id) }))
  }, "Proje silinemedi.")

  const addCourse = (item: Omit<Course, "id" | "createdAt" | "updatedAt">) => runMutation(async () => {
    const { client, userId } = requireSession()
    const { data, error } = await client.from("courses").insert(toCourseRow(item, userId)).select("*").single()
    if (error) throw error
    setWorkspace((current) => ({ ...current, courses: [mapCourse(requireData(data, "Ders kaydı dönmedi.")), ...current.courses] }))
  }, "Ders kaydedilemedi.")
  const updateCourse = (id: string, item: Omit<Course, "id" | "createdAt" | "updatedAt">) => runMutation(async () => {
    const { client, userId } = requireSession()
    const { user_id: _owner, ...values } = toCourseRow(item, userId)
    const { data, error } = await client.from("courses").update(values).eq("id", id).select("*").single()
    if (error) throw error
    const saved = mapCourse(requireData(data, "Ders bulunamadı veya erişim izni yok."))
    setWorkspace((current) => ({ ...current, courses: current.courses.map((row) => row.id === id ? saved : row) }))
  }, "Ders güncellenemedi.")
  const deleteCourse = (id: string) => runMutation(async () => {
    const { client } = requireSession()
    const { error } = await client.from("courses").delete().eq("id", id)
    if (error) throw error
    setWorkspace((current) => ({ ...current, courses: current.courses.filter((row) => row.id !== id) }))
  }, "Ders silinemedi.")

  const addPlan = (item: Omit<ProgramPlan, "id" | "createdAt" | "updatedAt">) => runMutation(async () => {
    const { client, userId } = requireSession()
    const { data, error } = await client.from("plans").insert(toPlanRow(item, userId)).select("*").single()
    if (error) throw error
    const saved = mapPlan(requireData(data, "Plan kaydı dönmedi."))
    setWorkspace((current) => ({ ...current, plans: [saved, ...current.plans] }))
    return saved
  }, "Plan kaydedilemedi.")
  const updatePlan = (id: string, changes: Partial<Omit<ProgramPlan, "id" | "createdAt">>) => runMutation(async () => {
    const { client, userId } = requireSession()
    const existing = workspace.plans.find((plan) => plan.id === id)
    if (!existing) throw new Error("Plan bulunamadı veya henüz yüklenmedi.")
    const { user_id: _owner, ...values } = toPlanRow({ ...existing, ...changes }, userId)
    const { data, error } = await client.from("plans").update(values).eq("id", id).select("*").single()
    if (error) throw error
    const saved = mapPlan(requireData(data, "Plan bulunamadı veya erişim izni yok."))
    setWorkspace((current) => ({ ...current, plans: current.plans.map((plan) => plan.id === id ? saved : plan) }))
  }, "Plan güncellenemedi.")
  const deletePlan = (id: string) => runMutation(async () => {
    const { client } = requireSession()
    const { error } = await client.from("plans").delete().eq("id", id)
    if (error) throw error
    setWorkspace((current) => ({ ...current, plans: current.plans.filter((plan) => plan.id !== id), journalEntries: current.journalEntries.map((entry) => entry.planId === id ? { ...entry, planId: null } : entry) }))
  }, "Plan silinemedi.")
  const savePlanTemplate = (plan: ProgramPlan, name: string) => runMutation(async () => {
    const { client, userId } = requireSession()
    const template = snapshotPlanAsTemplate(plan, name)
    const { data, error } = await client.from("plan_templates").insert(toPlanTemplateRow(template, userId)).select("*").single()
    if (error) throw error
    const saved = mapPlanTemplate(requireData(data, "Plan şablonu kaydı dönmedi."))
    setWorkspace((current) => ({ ...current, planTemplates: [saved, ...current.planTemplates.filter((entry) => entry.name.toLocaleLowerCase("tr-TR") !== saved.name.toLocaleLowerCase("tr-TR"))] }))
    return saved
  }, "Plan şablonu kaydedilemedi.")
  const deletePlanTemplate = (id: string) => runMutation(async () => {
    const { client } = requireSession()
    const { error } = await client.from("plan_templates").delete().eq("id", id)
    if (error) throw error
    setWorkspace((current) => ({ ...current, planTemplates: current.planTemplates.filter((template) => template.id !== id) }))
  }, "Plan şablonu silinemedi.")

  const addJournalEntry = (item: JournalEntryDraft) => runMutation(async () => {
    const { client, userId } = requireSession()
    const { data, error } = await client.from("journal_entries").insert(toJournalEntryRow(item, userId)).select("*").single()
    if (error) throw error
    setWorkspace((current) => ({ ...current, journalEntries: [mapJournalEntry(requireData(data, "Günlük kaydı dönmedi.")), ...current.journalEntries] }))
  }, "Günlük kaydı eklenemedi.")
  const updateJournalEntry = (id: string, item: JournalEntryDraft) => runMutation(async () => {
    const { client } = requireSession()
    const { data, error } = await client.from("journal_entries").update({ plan_id: item.planId, entry_date: item.entryDate, title: item.title, body: item.body, tags: item.tags }).eq("id", id).select("*").single()
    if (error) throw error
    const saved = mapJournalEntry(requireData(data, "Günlük kaydı bulunamadı veya erişim izni yok."))
    setWorkspace((current) => ({ ...current, journalEntries: current.journalEntries.map((entry) => entry.id === id ? saved : entry) }))
  }, "Günlük kaydı güncellenemedi.")
  const deleteJournalEntry = (id: string) => runMutation(async () => {
    const { client } = requireSession()
    const { error } = await client.from("journal_entries").delete().eq("id", id)
    if (error) throw error
    setWorkspace((current) => ({ ...current, journalEntries: current.journalEntries.filter((entry) => entry.id !== id) }))
  }, "Günlük kaydı silinemedi.")

  const value: DataContextType = {
    ...workspace, isLoaded, dataError, reloadWorkspace,
    addApplication, updateApplication, deleteApplication, addCommunityTask, updateCommunityTask, deleteCommunityTask,
    addProject, updateProject, deleteProject, addCourse, updateCourse, deleteCourse,
    addPlan, updatePlan, deletePlan, savePlanTemplate, deletePlanTemplate,
    addJournalEntry, updateJournalEntry, deleteJournalEntry,
    exportWorkspace: () => workspaceJson(workspace),
  }

  return <DataContext.Provider value={value}>
    {dataError && <div className="crm-data-error" role="alert"><span><strong>Bulut verisi:</strong> {dataError}</span><button type="button" onClick={() => void reloadWorkspace()}>Yeniden dene</button></div>}
    {children}
  </DataContext.Provider>
}

export function useData(): DataContextType {
  const context = useContext(DataContext)
  if (!context) throw new Error("useData must be used within a DataProvider")
  return context
}

export type { Application, CommunityTask, Course, JournalEntry, PlanTemplate, ProgramPlan, Project }
