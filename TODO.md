# Unified Personal CRM & Journal — delivery tracker

**Current branch:** `feature/unified-crm-planning`

**Scope:** integrate Plans and a private Journal into the existing Turkish CRM, using Supabase Free as the future persistence/auth target. The user will connect Supabase later. No Supabase project was created, no credentials were requested or added, no migration was applied remotely, and no existing local data was uploaded.

## Implemented

- [x] **Email/password sign-in and private shell.** Add a sign-in page and protected app shell. Do not expose public sign-up. The first account is provisioned manually by the owner after connecting Supabase. Sign-out clears the session. Missing configuration shows a setup-required state; the app does not create a fake session or fall back to browser-local writes.
- [x] **Supabase clients and session refresh.** Use `@supabase/ssr` browser/server clients and Next.js 15 `middleware.ts`. Verify claims with `auth.getClaims()`; never trust unverified cookies. Only the project URL and publishable key are used. Reject legacy `service_role` keys. HTTPS Preview cookies retain `SameSite=None; Secure`; local HTTP is handled separately.
- [x] **RLS isolation.** Every persisted table has `user_id` referencing `auth.users(id)`, RLS enabled, and owner-only CRUD policies based on `auth.uid() = user_id`. Client reads/writes also scope to the authenticated user. Journal entries have no public/shared URLs.
- [x] **Free-only boundary.** Document Supabase Free as the only target, link to official current pricing/billing terms, and do not configure billing, paid add-ons, or upgrade behavior. The app never upgrades automatically.
- [x] **No automatic local-data migration.** Existing browser keys are not read on sign-in, uploaded, or deleted. The user can explicitly download a local JSON backup from the setup page or authenticated dashboard. Cloud backup download is a separate user-triggered action.
- [x] **SQL schema.** Add `supabase/migrations/0001_unified_crm.sql` for `applications`, `community_tasks`, `projects`, `courses`, `plans`, `plan_templates`, `journal_entries`, `session_log_reminder_settings`, and `session_log_reminder_attempts`; include owner IDs, timestamps, constraints, indexes, RLS, and policies. The reminder settings store enablement, missing-log delay, repeat interval and maximum attempts; attempt rows store recipient, schedule/attempt times, status, provider ID, and errors. The future session-log/pair pointer has no foreign key yet because RUN-stage tables are not included. The migration is syntax-parsed locally but has not been applied to a database.
- [x] **Existing CRM persistence.** Preserve Turkish add/edit/delete flows for applications, community tasks, personal projects, and courses; load and save asynchronously to Supabase; show loading and retryable errors; confirm destructive deletes.
- [x] **Unified Plans persistence.** Create/edit/view/filter/delete `cohort`, `internship`, `thesis`, `personal_project`, and `other` plans. Persist plan type, title, purpose, status, date window, type-specific details, chronologically displayed phases, measurable targets, linked tasks, and task statuses. Changing overall plan dates does not silently move phase dates.
- [x] **Plan templates.** Include built-in cohort, internship, thesis, and general-project templates. Save and reuse user-owned plan structure only, not participant records or actuals.
- [x] **Dashboard aggregation.** Combine CRM counts, open plans, plan types, upcoming exam/application/share/community/phase/task dates, and the three most recent Journal entries, with links to source modules.
- [x] **Backup export.** Download only the currently authenticated user's cloud records as JSON. Legacy browser data is not automatically imported or uploaded.
- [x] **Private Journal.** Add `/journal` with dated entries containing title, non-empty body, tags, optional linked plan, timestamps, and owner ID. Support create/view/search/edit/delete, newest-first ordering, and a clear empty state. The dashboard shows the entry count and latest entries.
- [x] **Setup documentation.** Explain Free-only setup, the SQL migration path, public environment values, local sign-in and first-user provisioning, backup behavior, and how to connect later. State clearly that live data is unavailable until the user connects Supabase and applies the migration.

## Verified

- [x] `pnpm typecheck` passes.
- [x] `pnpm build` passes with Next.js 15.5.28 and the Supabase variables unset.
- [x] PostgreSQL parser accepts the migration as 24 statements; this does not imply it was executed against Supabase.
- [x] `GET /manus-routes.json` returns the declared eight page routes as JSON; the CRM root, `/journal`, and `/login` each returned HTTP 200 on the temporary local dev port.
- [x] Static scan found no application-side `localStorage`/`sessionStorage` access outside the explicit `lib/storage/workspace.ts` backup helper; `.env.local` and Supabase environment variables are absent.
- [x] `git diff --check` passes.
- [ ] **ESLint.** The existing `pnpm lint` script invokes `next lint`, which prompts to create an ESLint configuration because none exists. The prompt was cancelled rather than adding a new lint toolchain as an incidental change.
- [ ] **Live Supabase verification.** Auth, RLS, CRUD, and Journal privacy cannot be verified until the user connects a project and applies the migration; this is intentionally outside this implementation phase.

## Handoff / not performed

- [x] Commit and push the verified changes to `feature/unified-crm-planning` for review (implementation commit `e5a86f0`; tracker update follows). Do not merge, deploy, or alter `main`.
- [ ] Only after separate user direction: connect Supabase, apply the migration, provision an account, configure hosted public environment values, and test live Auth/RLS/CRUD.
- [ ] Only after separate user approval: migrate legacy browser records into Supabase.
- [ ] Later product stage: participant imports, mentor/mentee pairs, session logs, surveys, reminder scheduling/email delivery, data-quality alerts, impact formulas, cohort comparisons, and report exports. Reminder policy/history tables are prepared only; this branch does not send email.
