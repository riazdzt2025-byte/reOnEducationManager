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
AUTH_SECRET="একটি random secret, কমপক্ষে ৩২ অক্ষর"
INITIAL_ADMIN_NAME="School Administrator"
INITIAL_ADMIN_EMAIL="admin@example.com"
INITIAL_ADMIN_PASSWORD="কমপক্ষে ১২ অক্ষরের unique password"
```

`USER`, `PASSWORD`, `HOST`, `DBNAME` উদাহরণ মাত্র—নিজের Neon-এর আসল URL দিন। `AUTH_SECRET`-এর জন্য `openssl rand -base64 48` চালিয়ে তৈরি random মান ব্যবহার করুন; এটি কমপক্ষে ৩২ অক্ষরের হতে হবে। `.env.local` Git-এ ignore করা; এটি GitHub-এ commit করবেন না এবং URL/secret কাউকে পাঠাবেন না।

## Initial admin account কীভাবে কাজ করে

- `INITIAL_ADMIN_EMAIL` হবে admin-এর login email; `INITIAL_ADMIN_NAME` শুধু display name।
- `INITIAL_ADMIN_PASSWORD` আপনি নিজে তৈরি করবেন—কমপক্ষে ১২ এবং সর্বোচ্চ ২৫৬ অক্ষর, অন্য কোথাও ব্যবহৃত নয় এমন password দিন। এখানে বা chat-এ password পাঠাবেন না।
- `.env.local` save করার পরে dev server বন্ধ করে আবার চালান। `/login` পেজের setup check auth tables তৈরি করে এবং user table খালি থাকলেই এই credentials দিয়ে প্রথম admin account bootstrap করে।
- ওই email/password দিয়ে login করুন; এরপর **ব্যবহারকারী** পেজ থেকে প্রত্যেক কর্মীর আলাদা account ও role তৈরি করুন। Shared account এড়িয়ে চলুন।
- Admin তৈরি হয়ে গেলে `INITIAL_ADMIN_PASSWORD` environment variable সরিয়ে দিন; এটি password reset variable নয়। পরে password ভুলে গেলে bootstrap variable বদলালে existing account-এর password বদলাবে না—তখন নিরাপদ admin recovery/reset procedure দরকার।
- Vercel হলে Project → Settings → Environment Variables-এ `DATABASE_URL`, `AUTH_SECRET`, `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_PASSWORD` এবং ঐচ্ছিক `INITIAL_ADMIN_NAME` যোগ করে নতুন deployment দিন। Production, Preview ও Development environment-এ আলাদা মান দিন; real password কখনো source control-এ রাখবেন না।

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
