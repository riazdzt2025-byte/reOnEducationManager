import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { neon } from "@neondatabase/serverless";

// Read only the DATABASE_URL from the ignored local env file. Never print secrets.
if (!process.env.DATABASE_URL && existsSync(resolve(process.cwd(), ".env.local"))) {
  for (const line of readFileSync(resolve(process.cwd(), ".env.local"), "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*DATABASE_URL\s*=\s*(.*?)\s*$/);
    if (!match || match[1].startsWith("#")) continue;
    process.env.DATABASE_URL = match[1].replace(/^(["'])(.*)\1$/, "$2");
    break;
  }
}

const url = process.env.DATABASE_URL?.trim();
if (!url) {
  console.error("DATABASE_URL পাওয়া যায়নি। .env.local-এ সেট করুন অথবা environment variable হিসেবে দিন।");
  process.exit(1);
}

try {
  const sql = neon(url);
  const tables = await sql`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name IN ('education_app_state', 'reon_users', 'reon_sessions', 'reon_login_attempts') ORDER BY table_name`;
  const names = new Set(tables.map((row) => row.table_name));
  console.log("নিরাপদ read-only database preflight (কোনো PII বা secret দেখানো হয় না):");
  console.log(`Auth tables: ${["reon_users", "reon_sessions", "reon_login_attempts"].filter((name) => names.has(name)).join(", ") || "এখনো তৈরি হয়নি"}`);
  if (!names.has("education_app_state")) {
    console.log("School data: education_app_state table নেই (এখনো app initialize হয়নি বা অন্য schema ব্যবহৃত হচ্ছে)।");
  } else {
    const columns = await sql`SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'education_app_state'`;
    const hasRevision = columns.some((column) => column.column_name === "revision");
    const rows = hasRevision
      ? await sql`SELECT payload, updated_at, revision FROM education_app_state WHERE id = 1 LIMIT 1`
      : await sql`SELECT payload, updated_at FROM education_app_state WHERE id = 1 LIMIT 1`;
    if (!rows.length) {
      console.log("School data: state row নেই; প্রথম authenticated app initialization-এ demo seed হতে পারে।");
    } else {
      const payload = typeof rows[0].payload === "string" ? JSON.parse(rows[0].payload) : rows[0].payload;
      const count = (key) => Array.isArray(payload?.[key]) ? payload[key].length : 0;
      const updated = rows[0].updated_at ? new Date(rows[0].updated_at).toISOString() : "unknown";
      console.log(`School state row: আছে; revision=${hasRevision ? rows[0].revision : "legacy schema"}; last_updated=${updated}`);
      console.log(`Counts: students=${count("students")}, classes=${count("classes")}, staff=${count("staff")}, attendance=${count("attendance")}, feePayments=${count("feePayments")}, exams=${count("exams")}, notices=${count("notices")}, activities=${count("activities")}`);
      console.log(`Other collections: ${Object.keys(payload ?? {}).filter((key) => Array.isArray(payload[key])).length}; snapshot_size=${Buffer.byteLength(JSON.stringify(payload))} bytes`);
    }
  }
  if (names.has("reon_users")) {
    const rows = await sql`SELECT COUNT(*)::int AS count FROM reon_users`;
    console.log(`Auth users: ${Number(rows[0]?.count ?? 0)} (ইমেইল/নাম প্রকাশ করা হয়নি)`);
  }
  console.log("পরের ধাপ: real records থাকলে schema migration-এর আগে Neon backup/branch তৈরি করুন। এই command কোনো table বা record পরিবর্তন করেনি।");
} catch (error) {
  const detail = error && typeof error === "object" ? error : {};
  const cause = detail.cause && typeof detail.cause === "object" ? detail.cause : {};
  const code = detail.code ?? cause.code;
  const safeReasons = {
    "28P01": "Neon role/password authentication ব্যর্থ; reset-এর পরের connection string .env.local-এ আছে কি না যাচাই করুন।",
    "3D000": "Connection string-এ database name সঠিক কি না যাচাই করুন।",
    "42703": "Database-এর schema পুরোনো; preflight code update করে আবার চালান।",
    ENOTFOUND: "Neon host DNS-এ resolve হয়নি; hostname ও internet connection যাচাই করুন।",
    ECONNREFUSED: "Neon endpoint connection প্রত্যাখ্যান করেছে; endpoint/compute status যাচাই করুন।",
    ETIMEDOUT: "Neon endpoint-এ connection timeout; internet/firewall ও endpoint status যাচাই করুন।",
    ECONNRESET: "Neon connection মাঝপথে বন্ধ হয়েছে; আবার চেষ্টা করুন এবং endpoint status দেখুন।",
  };
  const reason = safeReasons[code] ?? (code ? `Database request ব্যর্থ হয়েছে (code ${code})।` : "Database connection/query ব্যর্থ হয়েছে; URL বা secret প্রকাশ না করে .env.local ও Neon project settings যাচাই করুন।");
  console.error(`Preflight ব্যর্থ। ${reason}`);
  process.exitCode = 1;
}
