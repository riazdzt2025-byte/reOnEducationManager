# Safe path from the legacy JSONB store to relational school data

## Current state

Authentication already uses separate PostgreSQL tables (`reon_users`, `reon_sessions`, `reon_login_attempts`). School-domain records still live in the single `education_app_state.payload` JSONB snapshot. The current request is intentionally **not** a destructive migration: the actual Neon contents have not yet been inspected, and the owner is unsure whether the snapshot contains real school records.

## Step 0 — inspect without exposing personal data

Run `npm run db:preflight` from the project root. It reads `.env.local` locally, issues SELECT-only queries, and prints table presence, collection counts, snapshot size/revision, and last-update time. It never prints the connection URL, student details, staff details, or email addresses. Share only the count summary if help is needed.

Before any migration that changes or retires the legacy row, create a Neon restore point/branch or a verified backup and confirm it can be restored. Never paste `DATABASE_URL`, `AUTH_SECRET`, a password hash, or an unredacted data export into chat.

## Relational cutover acceptance criteria

A safe cutover must be versioned and idempotent, preserve the legacy row during the transition, and use a transaction for import/cutover. It should create typed tables with primary keys, unique constraints, foreign keys and indexes for at least school settings, classes/sections, staff, students/guardians, subjects/class-subject links, attendance, fee heads/payments, income/expenses, payroll, exams/marks/questions, notices, transport, hostel, routines/lesson plans, discipline, SMS logs/templates, and audit events. Optional and malformed legacy references need a reported quarantine path rather than silent record loss.

The app must then read/write those tables through server-only repositories, validate mutations at the database boundary, use transactional domain operations (especially fee receipts/payroll), and stop updating the JSON snapshot only after row-count and sampled-record reconciliation passes. Multi-tenant `school_id` is deliberately out of scope unless requested; this is a single-school installation. Do not run a schema cutover against production until the preflight and backup/restore check are complete.
