# reOnEduMan — School Management System

A Bangla-first school management app built with Next.js and Neon PostgreSQL. It includes student, attendance, fee, payroll, exam, notice, SMS, hostel, transport, academic planning and reporting workflows.

**Software Developed & Maintained by Habibur Rahman Riaz**<br/>
**Asst. IT Officer, PKFSC**

## Local setup

1. Install Node.js 20+ and copy `.env.example` to `.env.local`.
2. Set a Neon PostgreSQL `DATABASE_URL` and a unique `AUTH_SECRET` (at least 32 characters; generate one with `openssl rand -base64 48`).
3. Set `INITIAL_ADMIN_NAME`, `INITIAL_ADMIN_EMAIL` and a unique `INITIAL_ADMIN_PASSWORD` (12–256 characters). The first admin is bootstrapped when the auth tables are first initialized and there are no users. Remove the bootstrap password from deployment environment after setup.
4. Run `npm install`, then `npm run dev` and visit `/login`.

Production build: `npm run build`; start with `npm start`. Do not commit `.env.local` or share initial credentials. Add further staff accounts from **ব্যবহারকারী** while signed in as an admin. The admin role also has a custom control center at `/admin`; it links to the existing management modules and is not Django's built-in admin framework. Roles: `admin`, `office`, `accounts`, and `teacher`; permissions are checked in middleware and again in sensitive server actions/API mutations. Sessions are HTTP-only, database-backed, expire after one hour, and are invalidated on logout or when an account is disabled.

## Database / prototype boundary

The current school-data store still uses one JSONB state row (`education_app_state`), and authentication uses separate PostgreSQL tables. The state row now has optimistic revision checks: a concurrent write is rejected rather than silently overwriting a newer school snapshot. When a configured Neon connection fails, server pages fail closed instead of showing seed/demo records. This is a single-school setup, not multi-tenant, and the domain store is still a prototype—not Django or a normalized relational backend. Without `DATABASE_URL`, demo data can be displayed but authentication is disabled; do not use demo mode for real student records. Before production use with sensitive records, plan the staged normalized-table migration, backups/restore drills, audit retention, HTTPS, database least-privilege credentials and applicable privacy/security review. SMS delivery is not a live gateway integration.

## Documentation

- Workflow inventory: [`docs/modules-and-workflows.md`](docs/modules-and-workflows.md)
- Local development/Neon setup: [`docs/vscode-setup.md`](docs/vscode-setup.md)
- Database health: `/api/health/db`
