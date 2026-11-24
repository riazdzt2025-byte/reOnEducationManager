# VS Code Clone ও Neon PostgreSQL সেটআপ

## ১) Repository clone / update

VS Code-এ `Ctrl+Shift+P` → **Git: Clone** নির্বাচন করে দিন:

```text
https://github.com/riazdzt2025-byte/reOnEducationManager.git
```

Project আগে clone করা থাকলে আবার clone করবেন না। project directory-তে terminal খুলে:

```powershell
git switch main
git pull origin main
```

## ২) Neon connection string সেট করা

Neon Console-এ project খুলুন → **Connect** → connection string copy করুন। Project root-এ (যেখানে `package.json` আছে) `.env.local` ফাইল তৈরি/খুলুন। `.env.example` থেকে কপি করতে PowerShell-এ:

```powershell
Copy-Item .env.example .env.local
```

`.env.local`-এ quotes-এর ভেতরে আপনার Neon URL বসান:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require"
```

`USER`, `PASSWORD`, `HOST`, `DBNAME` উদাহরণ মাত্র—নিজের Neon-এর আসল URL দিন। `.env.local` Git-এ ignore করা; এটি GitHub-এ commit করবেন না এবং URL/password কাউকে পাঠাবেন না।

## ৩) Install ও run

VS Code terminal-এ project root-এ চালান:

```powershell
npm install
npm run dev
```

`.env.local` পরিবর্তন করলে dev server-এ `Ctrl+C` দিয়ে বন্ধ করে আবার `npm run dev` চালান। এরপর `http://localhost:3000` খুলুন।

## ৪) Connection পরীক্ষা

Browser-এ খুলুন:

```text
http://localhost:3000/api/health/db
```

সংযোগ হলে JSON-এ `"configured": true`, `"connected": true`, `"mode": "neon"` পাবেন। URL না থাকলে `mode` হবে `demo`; connection ব্যর্থ হলে সাধারণ error দেখাবে। Connection string কখনো API response-এ ফেরত দেওয়া হয় না।

## App data storage

App startup-এ `education_app_state` নামে Neon PostgreSQL table স্বয়ংক্রিয়ভাবে তৈরি হয়। Table-এ row না থাকলে seed data একবার insert হয়; এরপর supported CRUD-গুলো JSONB state-এ save হয় এবং app restart হলেও থাকে। এটি prototype-এর single-row storage; production-এর আগে normalized tables, migrations, authentication, backups, এবং concurrent write handling যোগ করা উচিত।
