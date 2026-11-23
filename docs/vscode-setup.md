# VS Code Clone ও Neon Database URL সেটআপ

## ১) VS Code-এ repository clone

VS Code খুলে `Ctrl+Shift+P` (macOS: `Cmd+Shift+P`) চাপুন, **Git: Clone** নির্বাচন করুন, তারপর এই URL দিন:

```text
https://github.com/riazdzt2025-byte/reOnEducationManager.git
```

Clone হওয়ার পর **Open** নির্বাচন করুন।

### টার্মিনাল দিয়ে বিকল্প পদ্ধতি

VS Code-এর Terminal খুলে চালান:

```bash
git clone https://github.com/riazdzt2025-byte/reOnEducationManager.git
cd reOnEducationManager
code .
```

## ২) Neon URL `.env.local`-এ বসানো

Repository root-এ `.env.local` ফাইল রাখা হয়েছে। সেটি খুলে Neon Dashboard থেকে কপি করা connection string `DATABASE_URL`-এর quotes-এর মধ্যে paste করুন:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require"
```

`.env.local` Git-এ ignore করা আছে—এতে আসল password/URL নিরাপদে local-এ থাকবে। `.env.example` শুধু template; সেখানে আসল Neon URL বসাবেন না।

অন্য কম্পিউটারে clone করার পর `.env.local` না থাকলে:

```bash
cp .env.example .env.local
```

এরপর `.env.local`-এ connection string বসান।

## ৩) প্রকল্প চালু করা

```bash
npm install
npm run dev
```

তারপর browser-এ `http://localhost:3000` খুলুন। পরিবেশ ভেরিয়েবল পরিবর্তনের পর dev server বন্ধ করে আবার `npm run dev` চালান।

## গুরুত্বপূর্ণ

এখনকার prototype-এ ডেটা server-process-এর in-memory store-এ রাখা হয়। `DATABASE_URL`-এর config file তৈরি হয়েছে, কিন্তু অ্যাপের CRUD/API-কে Neon/PostgreSQL-এ যুক্ত করা এখনও বাকি। শুধু URL বসালেই বর্তমান ডেটা database-এ সংরক্ষণ হবে না। Neon-এর real URL chat, screenshot বা Git-এ প্রকাশ করবেন না।
