# BDEducationManager — School Management Prototype

Bangla-first education management system prototype based on the 150 unique reference screenshots from `bdeducationmanager.com`. Includes responsive navigation, school dashboard, seed data, and functional demo flows for student admission, attendance, SMS, notices, fees, and exam marks.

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
- Academic: classes/sections, subjects, timetable, lesson plan
- Attendance: date/class/section filters, bulk and per-student attendance marking
- Fees: monthly fee collection, receipt data, due status, fee heads
- Exams: exams, question bank, marks entry and result list
- Payroll, income/expense, hostel and transport overview
- Notices, SMS templates/composer/log, ID card/document templates, promotion, discipline, settings, reports

Module and workflow inventory: [`docs/modules-and-workflows.md`](docs/modules-and-workflows.md)
VS Code clone and Neon URL setup: [`docs/vscode-setup.md`](docs/vscode-setup.md)

## Demo-data note

The current app uses deterministic seed data based on the reference screenshots. Mutations are held in a server-process in-memory store, so they survive navigation/refresh while the process is running but reset when the server restarts. A production deployment needs a persistent database, authentication/authorization, and a real SMS gateway/PDF service.
