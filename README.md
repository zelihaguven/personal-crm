> **This project moved to [business-ops-tools/personal-crm](https://github.com/zelihaguven/business-ops-tools/tree/main/personal-crm).** This repository is archived and read-only. New work happens in the new location, which keeps the full commit history.

# Kişisel CRM — planning, records, and a private journal

A Turkish-language personal workspace for job applications, community work, school dates, personal projects, cohort programmes, internships, thesis work, and private journal entries. The unified dashboard summarizes plans, CRM records, upcoming dates, and recent notes.

## Current integration status

The application code is prepared for **Supabase Auth + Postgres**, but the user will connect the Supabase project later. No credentials are committed; no Supabase project was created or connected; no migration was applied to a live database; and no real local records were uploaded. Until the user supplies the project URL and publishable key and applies the SQL migration, the app shows a setup-required state and cannot save cloud records.

The target is **Supabase Free only**. Do not add paid services, paid add-ons, billing settings, or upgrades. Quotas and inactivity behavior can change; review [Supabase pricing](https://supabase.com/pricing) and [Free-plan billing details](https://supabase.com/docs/guides/platform/billing-on-supabase) for current terms. The app will not upgrade automatically if a quota or pause blocks use.

## Why this is more than a generic board

A generic task board can store free-text cards, but it does not naturally connect a cohort's targets, milestones, owners, and reusable plan structure with internship stages or thesis research phases. Forms can collect answers, but they do not make ongoing plans, deadlines, journal notes, and existing CRM records visible together. This app uses a typed plan model and a date-led journal while preserving the original CRM modules.

The product is PLAN-first. It creates and summarizes plans and journal entries; participant imports, session logs, surveys, impact calculations, email delivery, and reports remain later work. The migration already reserves reminder settings and delivery-attempt history for missing session logs, but no mail provider or scheduler is connected and no email is sent.

## Included modules

### Existing CRM

- **Job applications:** company, role, description, application date, status, and notes.
- **Community tasks:** community, task, weekly tasks, notes, and reminder date.
- **Personal projects:** project/post details, blog fields, sharing date, and design status.
- **School:** courses, instructors, resources, midterm dates, and final dates.

### Unified Plans

Every plan has a title, purpose, overall date range, status, type-specific details, dated phases, measurable targets, and tasks.

| Type | Details and starter structure |
|---|---|
| Cohort / programme | MentiGuide, Meslek Pusula, or Other; applications/mentee/mentor counts; phases for applications, matching, kick-off, sessions, midpoint, closing, and report; activity targets. Includes a Meslek Pusula two-week template. |
| Internship | Organisation, role, field, supervisor/contact, pipeline stage, milestones, and deliverables. |
| Thesis | Department, supervisor, research question/notes, roadmap, and tasks. |
| Personal project / Other | Flexible phases, goals, and tasks. |

Phases display in date order. Changing the overall plan date window does not silently move individually planned phases. Users can create, edit, search, filter, and delete plans; save and reuse structure-only templates; and edit targets and tasks.

### Private journal

The Journal page stores dated entries with a title, required body, tags, and an optional linked plan. Entries are searchable, editable, newest-first, and private to the authenticated user. The dashboard shows the Journal count and the three latest entries. Entries have no public share links.

## Data model

Every user-owned table has a UUID primary key, `user_id` referencing `auth.users(id)`, timestamps, and RLS policies requiring `auth.uid() = user_id` for reads and writes. Tables: `applications`, `community_tasks`, `projects`, `courses`, `plans`, `plan_templates`, `journal_entries`, `session_log_reminder_settings`, and `session_log_reminder_attempts`. Each plan stores validated `details`, `phases`, `targets`, and `tasks` JSONB on one row so a plan edit can be saved atomically. Journal entries are individual rows for date/search views. Reminder settings store enablement, missing-log delay, retry interval and attempt limit; attempt rows store recipient, schedule/attempt timestamps, status, provider ID and error text, linked to an owning plan. The future session-log/pair pointer has no foreign key yet because RUN-stage log/pair tables are outside this branch.

```mermaid
erDiagram
  AUTH_USER ||--o{ APPLICATION : owns
  AUTH_USER ||--o{ COMMUNITY_TASK : owns
  AUTH_USER ||--o{ CRM_PROJECT : owns
  AUTH_USER ||--o{ COURSE : owns
  AUTH_USER ||--o{ PLAN : owns
  AUTH_USER ||--o{ PLAN_TEMPLATE : owns
  AUTH_USER ||--o{ JOURNAL_ENTRY : owns
  AUTH_USER ||--o{ SESSION_LOG_REMINDER_SETTING : owns
  AUTH_USER ||--o{ SESSION_LOG_REMINDER_ATTEMPT : owns
  PLAN ||--o{ JOURNAL_ENTRY : optionally_links
  PLAN ||--o| SESSION_LOG_REMINDER_SETTING : configures
  PLAN ||--o{ SESSION_LOG_REMINDER_ATTEMPT : tracks
  PLAN {
    uuid id
    uuid user_id
    enum kind
    string title
    string summary
    enum status
    date start_date
    date end_date
    jsonb details
    jsonb phases
    jsonb targets
    jsonb tasks
  }
  JOURNAL_ENTRY {
    uuid id
    uuid user_id
    uuid plan_id
    date entry_date
    string title
    text body
    text[] tags
    timestamp created_at
    timestamp updated_at
  }
  SESSION_LOG_REMINDER_SETTING {
    uuid id
    uuid user_id
    uuid plan_id
    boolean enabled
    int missing_after_hours
    int repeat_interval_hours
    int max_attempts
  }
  SESSION_LOG_REMINDER_ATTEMPT {
    uuid id
    uuid user_id
    uuid plan_id
    uuid missing_item_id
    string recipient_email
    int attempt_number
    string status
    timestamp scheduled_for
    timestamp attempted_at
  }
```

The SQL migration is `supabase/migrations/0001_unified_crm.sql`. It is a file in this branch only; it has **not** been run against a database.

## Privacy and migration

- Email/password sign-in is required. Public registration is not exposed; the first user is created by the owner in Supabase Auth after connecting the project.
- RLS restricts all rows to the signed-in owner. The app uses only the Supabase project URL and publishable key. It never requires or exposes a `service_role` key.
- Existing browser-local records are **not** automatically read, uploaded, or deleted. The app includes a user-triggered JSON backup export. Migrating old local data to Supabase requires separate approval.
- No journal entries are seeded with real data.

## Connect Supabase later

1. Create or select a Supabase project on the **Free** plan. Do not add paid products or upgrade.
2. Apply `supabase/migrations/0001_unified_crm.sql` in the Supabase SQL Editor. This creates the tables, indexes, RLS, and owner policies.
3. Copy the project URL and publishable key into a local `.env.local` file using `.env.example` as a template. Never add a service-role key.
4. Provision the first email/password user in **Supabase Auth → Users**. Keep public sign-ups disabled unless you later want them.
5. Start the app, sign in, and create records. For hosting, add the same two public values to the chosen host's environment settings only after you decide to deploy.

The app supports local `http://localhost` development separately from HTTPS auth cookies. The official [Supabase SSR guide](https://supabase.com/docs/guides/auth/server-side/creating-a-client) describes cookie-based server/client clients and verified claims. The official [RLS guide](https://supabase.com/docs/guides/database/postgres/row-level-security) explains how policies govern API access. Free projects may pause after a week without activity, so a returning user might need to resume the project in Supabase.

## Local development

Requirements: Node.js 22 and the pinned pnpm version in `package.json`.

```bash
git clone https://github.com/zelihaguven/personal-crm.git
cd personal-crm
pnpm install
cp .env.example .env.local
# Fill the two public Supabase values only after you connect a project.
pnpm dev
```

Open `http://localhost:3000`. Without valid Supabase values, the app stays in a setup-required state and performs no database writes.

```bash
pnpm typecheck
pnpm build
pnpm start
```

## Project structure

```text
app/
  page.tsx                    unified dashboard
  login/page.tsx              email/password sign-in
  plans/page.tsx              cohort, internship, thesis, and general plans
  journal/page.tsx            private dated entries
  applications/               existing job-application CRUD
  community-tasks/            existing community task CRUD
  projects/                   existing personal-project CRUD
  school/                     existing course/date CRUD
components/
  plans/                       plan forms, details, templates, tasks
  journal/                     journal entry forms and list
  ui/                          existing shadcn/ui primitives
contexts/
  auth-context.tsx             Supabase browser session
  data-context.tsx             per-user Supabase CRUD and JSON export
lib/
  supabase/                    typed browser/server clients and session refresh
  planning/                    plan model, starter templates and date helpers
  storage/workspace.ts         local JSON export only; no automatic import
  workspace/types.ts           CRM entity and workspace types
supabase/migrations/           schema, indexes, RLS and owner policies
```

## Scope boundaries

This branch does not implement RUN/REPORT: no participant import, mentor–mentee pairs, session logging, surveys, activity actuals, data-quality alerts, missing-log email reminders, cohort comparison, impact summary, or PDF/CSV impact export. The existing production deployment remains unchanged; the user will connect Supabase later and review the feature branch before any merge or deployment.
