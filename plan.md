# Unified Personal CRM & Journal — implementation plan

## Goal

Integrate the existing Personal CRM and the cohort/internship/thesis planning workspace into the existing `personal-crm` repository, then add a private journal module. The dashboard should bring plans, CRM follow-ups, and recent journal entries into one personal workspace.

## User decisions and boundaries

- The user approved a **private cloud journal using Supabase with sign-in**. The user will connect their Supabase account/project later; this implementation must not connect to Supabase, create a project, request credentials in chat, or apply the migration remotely.
- Use **Supabase Free only**. Do not select or enable paid plans, add-ons, custom domains, usage billing, or upgrades. If a free quota is reached or a project pauses, show an actionable error and wait for the user's decision; never upgrade automatically.
- No real journal/CRM data may be copied from the browser into a cloud database without separate approval. Do not auto-migrate localStorage data. Preserve existing browser keys; provide a local JSON export/backup for later user-directed migration.
- Authentication is email/password. Keep public registration disabled in the app; the first account is provisioned manually in the Supabase dashboard after the user connects the project. Each account's rows are isolated with Postgres Row Level Security (RLS).
- Work on `feature/unified-crm-planning`, not `main`. Push a reviewable branch/PR only; do not merge or deploy the new database-backed release.
- UI language stays Turkish. Repository docs remain English with Turkish UI examples.

## Product behavior

### Existing CRM

Preserve the current Turkish CRUD flows and data fields for:

- job applications: company, role, description, application date, status, notes;
- community tasks: community, title, weekly tasks, notes, reminder date;
- personal projects: project/post details, blog details, share date, design status;
- school: course, instructor, resource, description, midterm, and final dates.

Persist these records per authenticated Supabase user. Show loading and retryable database-error states; never display a successful save until Postgres confirms it.

### Unified Plans

Use a shared Plan model with category `cohort`, `internship`, `thesis`, `personal_project`, or `other`. Common fields: title, purpose/summary, overall date window, lifecycle status, phases/milestones, measurable targets, and linked tasks.

- **Cohort:** programme (MentiGuide, Meslek Pusula, Other), applications, planned mentees, mentors, phases for applications, matching, kick-off, sessions, midpoint, closing, and report; dated activity targets with owner and phase.
- **Internship:** organisation, role/field, pipeline stage, supervisor/contact label, window, milestones for application, interview, offer, onboarding, work plan, review, and close-out; deliverables/tasks.
- **Thesis:** topic/working title, department, supervisor label, research question/notes, window, milestones for topic, proposal, literature, methodology, research/data, analysis, draft, and defense; tasks.
- **Personal Project / Other:** flexible notes, phases, goals/targets, and tasks.
- Built-in type templates are supplied in code. User-saved templates store plan structure only—not participant lists or actuals—and are private database rows.
- Phase lists are sorted by start date. Editing the overall plan window does not silently shift separately scheduled phases.

### Journal

- Add a dedicated `/journal` page for private dated entries with title, body, tags, and an optional linked Plan.
- Create, view, search, edit, and delete entries. Sort newest first. Require a non-empty body and display a clear empty state.
- Store entries in a `journal_entries` table with `user_id` ownership and RLS. Do not create public URLs or shared entry links.
- The dashboard shows the total and three latest entries; the Journal route is the place to review and create entries. Journal entries can link to their associated plan.

### Unified dashboard

Show counts across applications, community tasks, personal projects, courses, plans by type, and journal entries. Combine upcoming exams, application dates, share dates, community reminders, plan phases, plan-task deadlines, and recent journal entries. Link each item back to its source page.

## Data and security model

- Supabase Auth owns email/password sessions. Use `@supabase/ssr` with separate browser and server clients. Next.js 15.5.28 uses `middleware.ts` to refresh cookies. Server-side authorization checks use verified claims (`auth.getClaims()`), never trust an unverified cookie/session, and all data access remains protected by database RLS.
- Use the project's URL and **publishable key** only in browser-safe configuration. Never store a Supabase `service_role` key in source, `.env.example`, browser code, or the client bundle.
- Add `supabase/migrations/0001_unified_crm.sql` for `applications`, `community_tasks`, `projects`, `courses`, `plans`, `plan_templates`, `journal_entries`, and the future missing-session-log reminder settings/attempt tables. Every row has a UUID id, `user_id` referencing `auth.users(id)`, timestamps, and an owner policy requiring `auth.uid() = user_id` for select/insert/update/delete. Enable RLS for every table.
- Store each plan's `details`, `phases`, `targets`, and `tasks` as validated JSONB on its plan row so a plan edit is atomic. Store reusable template structure as JSONB on its template row. Journal entries remain separate rows to support date/search listing. All database queries filter to the current user's scope as well as relying on RLS.
- `DataProvider` loads the signed-in user's rows from Supabase, exposes async CRUD, updates UI state only after successful database writes, and exposes load/write errors. Export creates a local JSON backup. There is no localStorage fallback for new records.
- No local data is automatically uploaded or deleted. A future import requires a separate user-approved, visible action.

## Implementation approach and project structure

- Existing stack: Next.js App Router 15.5.28, React 19, TypeScript, Tailwind 3, shadcn/ui, Lucide, pnpm 11.25.0.
- Add `@supabase/supabase-js` and `@supabase/ssr`; keep the lockfile pinned/reproducible. Add `.env.example` for `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and local public origin. Do not create `.env.local` or fill credentials.
- `app/login/page.tsx` is the email/password sign-in page. The private app shell guards all CRM, Plan, and Journal pages and shows a setup-required screen when env values are missing. No public sign-up route.
- `contexts/auth-context.tsx` owns the browser session. `contexts/data-context.tsx` owns typed per-user database CRUD and export. `lib/supabase/` holds typed browser/server clients and middleware refresh helpers.
- `lib/workspace/types.ts` and `lib/planning/types.ts` define the app entities; `lib/storage/workspace.ts` becomes a local backup/export helper only and must not read legacy records automatically.
- `app/plans/page.tsx`, `app/journal/page.tsx`, and `components/plans/` / `components/journal/` provide focused CRUD interfaces; keep current CRM routes intact.
- `app/page.tsx` summarizes all current modules. `components/navigation.tsx` shows unified navigation plus a sign-out action.
- `supabase/migrations/` is prepared for the user's later connection. The README explains how to apply it and add the two public environment values. The app is fail-closed until that is done.

## Free-tier operating note

Use only Supabase Free. Quotas and inactivity behavior may change; direct the user to [Supabase Pricing](https://supabase.com/pricing) and [Supabase billing](https://supabase.com/docs/guides/platform/billing-on-supabase) for current terms. Do not imply an uptime guarantee or upgrade automatically.

Supabase's official [SSR client guide](https://supabase.com/docs/guides/auth/server-side/creating-a-client) recommends `@supabase/ssr`, cookie-based browser/server clients, `middleware.ts` on Next.js 15 and verified `getClaims()` for server-side auth. Its [RLS guide](https://supabase.com/docs/guides/database/postgres/row-level-security) explains that enabling RLS without policies blocks API access; add an explicit per-user policy to every table.

## Visual design

- **Movement:** a calm editorial field notebook for an integrated personal workspace, not a generic admin dashboard.
- **Principles:** clear next actions; one coherent view across plans and records; warm but restrained; private data is visibly private.
- **Color:** warm paper/linen surfaces, deep pine-green as the ownable accent, and small clay/ochre signals for status and deadlines. Keep contrast accessible.
- **Layout:** persistent compact navigation and a broad main workspace. The dashboard leads with one human-readable summary, recent journal entries, and an ordered upcoming list; the plan view uses a timeline rail and task board; the journal uses a readable date-led entry list.
- **Signature elements:** date-led milestone rail, restrained numbered phase marks, and journal entries marked by day/month.
- **Interaction:** direct add/edit, explicit delete confirmation, clear saved/loading/error states, keyboard-accessible controls, and a sign-out action.
- **Motion:** short transitions only; respect `prefers-reduced-motion`.
- **Typography:** existing system sans for forms/data; restrained serif display face for headings. No remote font download.
- **Brand:** “Kişisel CRM” — personal, organized, calm. Example copy: “Bugün hangi adım ilerliyor?” and “Aklındakileri kaydet, yoluna devam et.”
- **Mark:** use the existing connected-node/compass-style Lucide mark and wordmark.
- **Signature color:** pine green, approximately `#234C40`.

## Out of scope

No connector login, Supabase project creation, migration execution, credentials, real-data upload, paid plan/add-on, Vercel merge/deployment, email delivery/scheduling, mentor/mentee session logs, CSV imports, surveys, impact reporting, AI, chat, payments, or mobile app in this task. The migration prepares reminder policy and attempt-history tables only. Later work may add a user-approved import flow and the RUN/REPORT product stages.
