# Product requirements — unified personal CRM and journal

## Product goal

Bring personal CRM records, cohort/internship/thesis planning, and a private dated journal into one workspace. The user should be able to persist plans and notes across browser sessions, see upcoming work together, and keep personal records private through authenticated database access.

## Problem

The current CRM keeps useful records in separate sections and stores them only in the browser. Plans, research notes, and ongoing journal entries are easy to lose and do not sync across devices. Generic task boards do not model measurable programme targets or type-specific milestones. The unified app adds a shared plan model and a searchable journal while preserving the existing CRM modules.

## Users and access

- The personal owner using this as a private journal, CRM, and planning workspace.
- A programme organizer planning MentiGuide or Meslek Pusula cohorts.
- A student managing internships, thesis work, and courses.

Email/password sign-in is required for cloud access. Public registration is not exposed in the app; the first account is provisioned manually by the user after connecting Supabase. Every account sees only its own rows through Postgres Row Level Security (RLS). The app uses Supabase Free only and does not configure paid features.

## Goals

1. Keep existing job applications, community tasks, personal projects, and school records usable and persist them in Postgres.
2. Add a common Plan model for cohort, internship, thesis, personal project, and other work.
3. Create, edit, search/filter, review, and remove plans; manage phases, measurable targets, tasks, and reusable templates.
4. Add private date-based journal entries, tags, search, editing, and optional association with a plan.
5. Bring upcoming work and recent journal notes into one dashboard.
6. Do not upload existing browser-local data unless the user separately approves a visible migration.
7. Keep database setup on Supabase Free; never upgrade automatically or enable paid add-ons.

## User stories

- As a personal user, I can sign in securely and keep my CRM and plans in a database that persists across browsers/devices.
- As a journal user, I can write a dated note, add tags, search old entries, edit/delete my own entries, and optionally link an entry to a plan.
- As a programme organizer, I can set up a cohort plan with programme, overall dates, application/mentee/mentor counts, phases, targets, owners, and tasks.
- As an internship applicant, I can track an opportunity's organization, role, contact, pipeline stage, milestones, and deliverables.
- As a student, I can organize a thesis question, department, supervisor, timeline, reading target, and tasks.
- As a user, I can save and reuse a plan structure without copying participant data or future actuals.
- As a user, I can see future CRM/Plan dates and recent journal entries together on the dashboard.
- As an owner, I can download a JSON backup of my own cloud records.

## Functional scope — current branch

### Authentication and data access

- Email/password sign-in and sign-out via Supabase Auth; no in-app public sign-up.
- Supabase SSR browser/server clients and session refresh middleware for Next.js 15.
- Verified server-side claims; all persisted data restricted by `auth.uid() = user_id` RLS policies.
- No service-role key in client code. Missing project URL/publishable key shows a setup-required state and blocks database writes.
- Existing localStorage data remains untouched and is not automatically copied to the database. A later migration is a separate approval.

### Existing CRM

- Applications: company, role, description, date, status, notes.
- Community tasks: community, title, weekly tasks, notes, reminder date.
- Personal projects: project/post fields, blog fields, share date, design status.
- School: course, instructor, resource, description, midterm, final date.
- Keep existing Turkish add/edit/delete flows and persist to per-user Supabase rows with loading/error feedback.

### Unified Plans

- Common fields: type, title, summary, overall start/end dates, lifecycle status, type details, phases, targets, and tasks.
- Types: `cohort`, `internship`, `thesis`, `personal_project`, `other`.
- Cohort: MentiGuide/Meslek Pusula/Other, applications, mentees, mentors, dated programme phases, activity targets.
- Internship: organization, role, field, supervisor, pipeline stage, window, milestones, deliverables/tasks.
- Thesis: department, supervisor, research question/notes, milestones and tasks.
- Templates: cohort two-week plan, internship journey, thesis roadmap, personal project, general plan. Custom templates copy structure only.
- Phase lists sort by date. Changing overall plan dates does not silently move phase dates.
- Targets contain name, numerical target, unit, date, optional owner/phase. Tasks contain title, optional owner, due date, status, optional phase.

### Journal

- `journal_entries` rows contain date, title, body, tags, optional `plan_id`, timestamps and `user_id`.
- Support create, view, search, edit, delete and newest-first list; body is required.
- Dashboard shows the Journal count and the three latest entries linking to the private entry workspace. No public journal URLs or shared entries.

### Cross-module dashboard

- Open plans = status `planning` or `active`.
- Open plan tasks = plan tasks with status other than `done`.
- Pending applications = existing application records with status `Beklemede`.
- Upcoming records include future phase starts, unfinished plan-task due dates, school dates, project sharing dates, community reminder dates, and application dates. The display lists the nearest eight and the count includes all future records.
- Show plan counts by type and recent journal entries with links to their source pages.

### Persistence and privacy

- Tables: `applications`, `community_tasks`, `projects`, `courses`, `plans`, `plan_templates`, `journal_entries`, `session_log_reminder_settings`, `session_log_reminder_attempts`.
- All tables enable RLS. Each has `user_id` referencing Supabase Auth, with owner-only CRUD policies. Client queries additionally scope by current user.
- Plan details/phases/targets/tasks and template structure use validated JSONB on their owner row; journal entries are individual searchable rows.
- Prepared reminder model stores per-plan enablement, missing-log delay, retry interval, maximum attempts, recipient, schedule/attempt timestamps, status, provider message ID, and error text. Its missing-item pointer is reserved for future session-log/pair rows; the RUN tables and email scheduler/provider are not part of this branch, so it does not send email.
- Database writes update UI state only after success; query and save errors remain visible and retryable.
- Local JSON export is user-triggered and includes only the signed-in user's records. No automatic localStorage import or cloud upload.

## Free-tier and rollout constraints

The current design targets Supabase Free only. Quotas and inactivity behavior can change; the UI/docs link to official information. This branch must not change the user's billing, select paid add-ons, apply a remote migration, or create a Supabase project.

The user will connect Supabase later. This branch prepares the migration, `.env.example`, auth flow, RLS, and database CRUD but does not claim live database verification until credentials and a project are supplied by the user.

## Non-goals / future work

- Automatic migration of existing browser data; requires separate approval.
- Participant import/management, pairings, mentor session logs, activity actuals, surveys, unique links, response tracking, data-quality alerts, and missing-session-log email delivery/scheduling. The policy and delivery-history schema is prepared only.
- Impact formulas, target-vs-actual reporting, before/after survey comparison, cohort comparisons, lessons learned, and CSV/PDF impact export.
- Paid Supabase plan/add-ons, billing changes, Vercel merge/deployment, or external data providers.
- AI, chat, video calls, payments, or mobile app.

## Success measures

- The connected app loads a user's own rows across sessions/devices and prevents another authenticated user from reading or changing those rows.
- A user can create, search, and edit journal entries; entries remain private to that user.
- Plans and existing CRM records can be created, edited, filtered, and deleted without losing data on reload.
- Dashboard upcoming records link to the right source module.
- Missing configuration, authentication, and database errors are explicit; no success is shown before a confirmed write.
- This branch builds and typechecks. Live Supabase Auth, RLS, and CRUD are pending the user's later connection and cannot be claimed as runtime-verified now.
