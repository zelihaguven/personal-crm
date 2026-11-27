"use client"

import { useMemo } from "react"
import Link from "next/link"
import { ArrowDownToLine, ArrowRight, BriefcaseBusiness, CalendarDays, CheckCircle2, Clock3, FolderKanban, GraduationCap, Layers3, NotebookPen, UsersRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useData } from "@/contexts/data-context"
import { localDateISO, planKindLabels, sortPhasesChronologically } from "@/lib/planning/templates"
import { downloadLegacyLocalBackup } from "@/lib/storage/workspace"
import type { PlanKind } from "@/lib/planning/types"

interface UpcomingItem {
  id: string
  title: string
  date: string
  type: string
  href: string
  context: string
}

const kindOrder: PlanKind[] = ["cohort", "internship", "thesis", "personal_project", "other"]
const kindIcons = { cohort: UsersRound, internship: BriefcaseBusiness, thesis: GraduationCap, personal_project: FolderKanban, other: Layers3 }

function dateLabel(value: string): string {
  if (!value) return "Tarih yok"
  const date = new Date(`${value}T12:00:00`)
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", year: "numeric" }).format(date)
}

function isDate(value: string): boolean {
  return Boolean(value) && !Number.isNaN(new Date(`${value}T12:00:00`).getTime())
}

export default function Dashboard() {
  const { applications, communityTasks, projects, courses, plans, journalEntries, isLoaded, exportWorkspace } = useData()
  const today = localDateISO()

  const upcoming = useMemo(() => {
    if (!isLoaded) return []
    const items: UpcomingItem[] = []
    for (const course of courses) {
      if (isDate(course.midtermDate) && course.midtermDate >= today) items.push({ id: `mid-${course.id}`, title: `${course.courseName} · Vize`, date: course.midtermDate, type: "Sınav", href: "/school", context: "Okul" })
      if (isDate(course.finalDate) && course.finalDate >= today) items.push({ id: `final-${course.id}`, title: `${course.courseName} · Final`, date: course.finalDate, type: "Sınav", href: "/school", context: "Okul" })
    }
    for (const project of projects) if (isDate(project.shareDate) && project.shareDate >= today) items.push({ id: `project-${project.id}`, title: `${project.projectName} · Paylaşım`, date: project.shareDate, type: "Proje", href: "/projects", context: "Kişisel projeler" })
    for (const task of communityTasks) if (isDate(task.reminderDate) && task.reminderDate >= today) items.push({ id: `community-${task.id}`, title: task.title, date: task.reminderDate, type: "Topluluk", href: "/community-tasks", context: task.communityName })
    for (const plan of plans.filter((item) => item.status !== "completed")) {
      for (const phase of sortPhasesChronologically(plan.phases)) if (isDate(phase.startDate) && phase.startDate >= today) items.push({ id: `phase-${plan.id}-${phase.id}`, title: phase.name, date: phase.startDate, type: "Faz", href: "/plans", context: plan.title })
      for (const task of plan.tasks) if (task.status !== "done" && isDate(task.dueDate) && task.dueDate >= today) items.push({ id: `plan-task-${plan.id}-${task.id}`, title: task.title, date: task.dueDate, type: "Görev", href: "/plans", context: plan.title })
    }
    return items.sort((a, b) => a.date.localeCompare(b.date))
  }, [communityTasks, courses, isLoaded, plans, projects, today])

  const activePlans = plans.filter((plan) => plan.status === "active" || plan.status === "planning")
  const openPlanTasks = plans.reduce((sum, plan) => sum + plan.tasks.filter((task) => task.status !== "done").length, 0)
  const pendingApplications = applications.filter((application) => application.status === "Beklemede").length
  const upcomingCount = upcoming.length
  const visibleUpcoming = upcoming.slice(0, 8)
  const recentJournalEntries = journalEntries.slice(0, 3)
  const planCounts = kindOrder.map((kind) => ({ kind, count: plans.filter((plan) => plan.kind === kind).length }))

  const downloadBackup = () => {
    const blob = new Blob([exportWorkspace()], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = `personal-crm-yedek-${new Date().toISOString().slice(0, 10)}.json`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  if (!isLoaded) {
    return <div className="crm-page" aria-busy="true"><div className="crm-page-heading"><div><p className="crm-eyebrow">KİŞİSEL ÇALIŞMA ALANI</p><h1 className="crm-display-title">Genel bakış</h1><p className="crm-lede">Hesabına ait özel kayıtlar yükleniyor.</p></div></div><div className="crm-skeleton-row"><span /><span /><span /></div><div className="crm-skeleton-panel" /></div>
  }

  return (
    <div className="crm-page dashboard-page">
      <section className="crm-dashboard-hero">
        <div className="crm-dashboard-hero-copy">
          <p className="crm-eyebrow">KİŞİSEL ÇALIŞMA ALANI</p>
          <h1 className="crm-display-title">Birçok alan.<br /><em>Tek bir bakış.</em></h1>
          <p className="crm-lede">Kohort, staj, tez, başvuru ve günlük işlerin arasında sıradaki adımı kaybetme.</p>
          <div className="crm-hero-actions"><Link href="/plans" className="crm-hero-primary">Bir plan oluştur <ArrowRight className="ml-2 h-4 w-4" /></Link><Button variant="outline" onClick={downloadBackup}><ArrowDownToLine className="mr-2 h-4 w-4" />Bulut yedeği indir</Button><Button variant="ghost" onClick={downloadLegacyLocalBackup}><ArrowDownToLine className="mr-2 h-4 w-4" />Eski yerel veriyi indir</Button></div>
        </div>
        <div className="crm-dashboard-hero-side">
          <span className="crm-orbit-mark"><Layers3 size={34} strokeWidth={1.5} /></span>
          <span className="crm-hero-side-kicker">PLAN · RUN · REFLECT</span>
          <p>Küçük adımları görünür kıl. Büyük resmi birlikte tut.</p>
        </div>
      </section>

      <div className="crm-local-note"><span className="crm-local-dot" /> Bu alan hesabına özeldir. “Yedek indir” yalnızca açıkça tıkladığında kayıtlarının bir kopyasını cihazına indirir.</div>

      <section className="crm-summary-band" aria-label="Özet göstergeler">
        <div><span>Açık plan</span><strong>{activePlans.length}</strong><small>Planlanıyor veya devam ediyor</small></div>
        <div><span>Açık plan görevi</span><strong>{openPlanTasks}</strong><small>Henüz tamamlanmayanlar</small></div>
        <div><span>Bekleyen başvuru</span><strong>{pendingApplications}</strong><small><Link href="/applications">Başvurulara git <ArrowRight size={13} /></Link></small></div>
        <div><span>Yaklaşan tarih</span><strong>{upcomingCount}</strong><small>Takvimde sıradakiler</small></div>
      </section>

      <div className="crm-dashboard-grid">
        <section className="crm-panel crm-upcoming-panel">
          <header className="crm-section-heading"><div><p className="crm-eyebrow">SIRADAKİLER</p><h2>Yaklaşan işler</h2><p>Fazlar, görevler, sınavlar ve hatırlatmalar.</p></div><CalendarDays size={20} /></header>
          {visibleUpcoming.length ? <ol className="crm-upcoming-list">{visibleUpcoming.map((item) => <li key={item.id}>
            <span className="crm-upcoming-date"><strong>{new Date(`${item.date}T12:00:00`).getDate()}</strong><small>{new Intl.DateTimeFormat("tr-TR", { month: "short" }).format(new Date(`${item.date}T12:00:00`))}</small></span>
            <Link href={item.href} className="crm-upcoming-main"><strong>{item.title}</strong><small>{item.context} · {dateLabel(item.date)}</small></Link>
            <span className="crm-upcoming-type">{item.type}</span>
          </li>)}</ol> : <div className="crm-empty-inline"><CheckCircle2 size={20} /><div><strong>Takvim sakin.</strong><p>Yaklaşan bir tarih eklendiğinde burada görünecek.</p></div></div>}
        </section>

        <section className="crm-panel crm-plans-panel">
          <header className="crm-section-heading"><div><p className="crm-eyebrow">BÜYÜK RESİM</p><h2>Plan portföyü</h2><p>{plans.length} plan türü, tek çalışma alanı.</p></div><Link href="/plans" aria-label="Tüm planları görüntüle"><ArrowRight size={19} /></Link></header>
          <div className="crm-plan-type-list">{planCounts.map(({ kind, count }) => {
            const Icon = kindIcons[kind]
            return <Link key={kind} href="/plans" className="crm-plan-type-row"><span className="crm-type-icon"><Icon size={17} /></span><span>{planKindLabels[kind]}</span><strong>{count}</strong></Link>
          })}</div>
          {plans.length === 0 && <p className="crm-panel-note">Bir kohort, staj veya tez planı oluşturarak zaman çizelgeni buraya ekle.</p>}
          <Link href="/plans" className="crm-panel-link">Planlama masasına git <ArrowRight size={15} /></Link>
        </section>
      </div>

      <section className="crm-record-strip">
        <div className="crm-record-strip-heading"><div><p className="crm-eyebrow">CRM ALANLARI</p><h2>Günlük kayıtlar</h2></div><span>Hepsi hesabına özel</span></div>
        <div className="crm-record-links">
          <Link href="/applications"><BriefcaseBusiness size={18} /><span><strong>Başvurular</strong><small>{applications.length} kayıt</small></span><ArrowRight size={15} /></Link>
          <Link href="/community-tasks"><UsersRound size={18} /><span><strong>Topluluk görevleri</strong><small>{communityTasks.length} kayıt</small></span><ArrowRight size={15} /></Link>
          <Link href="/projects"><FolderKanban size={18} /><span><strong>Kişisel projeler</strong><small>{projects.length} kayıt</small></span><ArrowRight size={15} /></Link>
          <Link href="/school"><GraduationCap size={18} /><span><strong>Okul</strong><small>{courses.length} ders</small></span><ArrowRight size={15} /></Link>
          <Link href="/journal"><NotebookPen size={18} /><span><strong>Özel günlük</strong><small>{journalEntries.length} kayıt</small></span><ArrowRight size={15} /></Link>
        </div>
      </section>

      <section className="crm-panel crm-journal-preview">
        <header className="crm-section-heading"><div><p className="crm-eyebrow">ÖZEL GÜNLÜK</p><h2>Son düşünceler</h2><p>Günlük notların yalnızca hesabında görünür.</p></div><Link href="/journal" aria-label="Özel günlüğü aç"><ArrowRight size={19} /></Link></header>
        {recentJournalEntries.length ? <div className="crm-journal-preview-list">{recentJournalEntries.map((entry) => <Link key={entry.id} href="/journal" className="crm-journal-preview-item"><span className="crm-journal-preview-date">{dateLabel(entry.entryDate)}</span><strong>{entry.title || "Başlıksız kayıt"}</strong><p>{entry.body.length > 160 ? `${entry.body.slice(0, 160)}…` : entry.body}</p></Link>)}</div> : <div className="crm-empty-inline"><NotebookPen size={19} /><div><strong>Günlüğün hazır.</strong><p>İlk özel notunu eklediğinde burada en son kayıtlarını göreceksin.</p><Link href="/journal" className="crm-panel-link">Günlüğe git <ArrowRight size={14} /></Link></div></div>}
      </section>

      <footer className="crm-footer-note"><Clock3 size={14} /> Günlük ve CRM kayıtları Supabase hesabına özel RLS kurallarıyla korunur.</footer>
    </div>
  )
}
