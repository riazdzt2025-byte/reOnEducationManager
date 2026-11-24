# reOnEduMan — School Management System

A Bangla-first education management system with responsive navigation, a school dashboard, and workflows for student admission, attendance, fees, payroll, exams, notices, SMS, hostel, transport, academic planning, and reports.

**Software Developed & Maintained by Habibur Rahman Riaz**

## Run locally

```bash
npm install
npm run dev
```

The dev server binds to `0.0.0.0:3000`. Production build:

```bash
npm run build
npm start
```

## Main sections

- Dashboard: student, attendance, income, class and activity summaries
- Students: search/filter, detail and fee history, active toggle, delete, admission/edit form
- Academic: classes/sections, subjects, timetable and lesson plans
- Attendance: date/class/section filters and attendance marking
- Fees: monthly fee collection, receipt data, due status and fee heads
- Exams: exams, question bank, marks entry and results
- Payroll, income/expense, hostel and transport workflows
- Notices, SMS templates/composer/log, documents, promotion, discipline, settings and reports

Module and workflow inventory: [`docs/modules-and-workflows.md`](docs/modules-and-workflows.md)
Local development and Neon URL setup: [`docs/vscode-setup.md`](docs/vscode-setup.md)

## Neon database

Set `DATABASE_URL` in your local `.env.local` to enable Neon persistence. On first startup, the app creates `education_app_state` and seeds it if empty. Supported workflows persist app-state snapshots in JSONB. Without a URL, the app runs in demo memory mode. Check the connection at `/api/health/db`.

This is an initial prototype storage layer, not a normalized production schema. A production deployment still needs relational migrations, authentication/authorization, backups, concurrency controls, and a real SMS gateway/PDF service.
