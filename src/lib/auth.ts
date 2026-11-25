import "server-only";
import { cookies } from "next/headers";
import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { signSession, verifySession, type AuthRole, type PublicUser } from "@/lib/auth-token";

export const AUTH_COOKIE = "reon_session";
export type { PublicUser } from "@/lib/auth-token";
type AuthGlobal = typeof globalThis & { __reonAuthSql?: ReturnType<typeof neon>; __reonAuthInit?: Promise<void> };
const globals = globalThis as AuthGlobal;
const roles: AuthRole[] = ["admin", "office", "accounts", "teacher"];
function authSecret() { return process.env.AUTH_SECRET?.trim() ?? ""; }
function getSql() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) throw new Error("DATABASE_URL প্রয়োজন; demo mode-এ login সক্রিয় করা যাবে না।");
  if (!globals.__reonAuthSql) globals.__reonAuthSql = neon(url);
  return globals.__reonAuthSql;
}
function requireSecret() {
  const secret = authSecret();
  if (secret.length < 32) throw new Error("AUTH_SECRET Vercel Environment Variables-এ অন্তত ৩২ অক্ষরের random secret হিসেবে সেট করুন।");
  return secret;
}
export async function ensureAuthSchema() {
  requireSecret();
  if (globals.__reonAuthInit) return globals.__reonAuthInit;
  globals.__reonAuthInit = (async () => {
    const sql = getSql();
    await sql`CREATE TABLE IF NOT EXISTS reon_users (
      id UUID PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin','office','accounts','teacher')),
      password_hash TEXT NOT NULL, is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
    await sql`CREATE TABLE IF NOT EXISTS reon_sessions (
      id UUID PRIMARY KEY, user_id UUID NOT NULL REFERENCES reon_users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE, expires_at TIMESTAMPTZ NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
    await sql`CREATE INDEX IF NOT EXISTS reon_sessions_user_idx ON reon_sessions(user_id)`;
    await sql`CREATE TABLE IF NOT EXISTS reon_login_attempts (
      email TEXT PRIMARY KEY, attempts INTEGER NOT NULL DEFAULT 0,
      locked_until TIMESTAMPTZ, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
    await bootstrapInitialAdmin(sql);
  })().catch((error) => { globals.__reonAuthInit = undefined; throw error; });
  return globals.__reonAuthInit;
}
function hashPassword(password: string) {
  if (password.length < 12 || password.length > 256) throw new Error("পাসওয়ার্ড ১২–২৫৬ অক্ষরের হতে হবে।");
  const salt = randomBytes(16);
  const derived = scryptSync(password, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 128 * 1024 * 1024 });
  return `scrypt$32768$8$1$${salt.toString("hex")}$${derived.toString("hex")}`;
}
function verifyPassword(password: string, encoded: string) {
  const [kind, n, r, p, saltHex, hashHex] = encoded.split("$");
  if (kind !== "scrypt" || !saltHex || !hashHex) return false;
  try {
    const expected = Buffer.from(hashHex, "hex");
    const actual = scryptSync(password, Buffer.from(saltHex, "hex"), expected.length, { N: Number(n), r: Number(r), p: Number(p), maxmem: 128 * 1024 * 1024 });
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch { return false; }
}
async function bootstrapInitialAdmin(sql = getSql()) {
  const rows = await sql`SELECT COUNT(*)::int AS count FROM reon_users` as unknown as { count: number }[];
  if (Number(rows[0]?.count ?? 0) > 0) return;
  const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.INITIAL_ADMIN_PASSWORD;
  if (!email || !password) return;
  const name = process.env.INITIAL_ADMIN_NAME?.trim() || "School Admin";
  const id = randomUUID();
  await sql`INSERT INTO reon_users (id, email, name, role, password_hash)
    VALUES (${id}::uuid, ${email}, ${name}, 'admin', ${hashPassword(password)})
    ON CONFLICT (email) DO NOTHING`;
}
function tokenHash(token: string) { return createHash("sha256").update(token).digest("hex"); }
export async function authSetupStatus() {
  if (authSecret().length < 32 || !process.env.DATABASE_URL?.trim()) return { configured: false, hasAdmin: false };
  try {
    await ensureAuthSchema();
    const rows = await getSql()`SELECT EXISTS(SELECT 1 FROM reon_users WHERE role = 'admin' AND is_active = TRUE) AS has_admin` as unknown as { has_admin: boolean }[];
    return { configured: true, hasAdmin: Boolean(rows[0]?.has_admin) };
  } catch { return { configured: false, hasAdmin: false }; }
}
export async function authenticate(emailInput: string, password: string) {
  await ensureAuthSchema();
  const email = emailInput.trim().toLowerCase();
  const sql = getSql();
  const attempt = await sql`SELECT locked_until FROM reon_login_attempts WHERE email = ${email}` as unknown as { locked_until: string | null }[];
  if (attempt[0]?.locked_until && new Date(attempt[0].locked_until).getTime() > Date.now()) throw new Error("অনেকবার ভুল চেষ্টা হয়েছে। ১৫ মিনিট পরে চেষ্টা করুন।");
  const rows = await sql`SELECT id::text, email, name, role, password_hash, is_active FROM reon_users WHERE email = ${email} LIMIT 1` as unknown as Array<{ id: string; email: string; name: string; role: AuthRole; password_hash: string; is_active: boolean }>;
  const user = rows[0];
  if (!user || !user.is_active || !verifyPassword(password, user.password_hash)) {
    await sql`INSERT INTO reon_login_attempts (email, attempts, updated_at) VALUES (${email}, 1, NOW())
      ON CONFLICT (email) DO UPDATE SET
        attempts = CASE WHEN reon_login_attempts.updated_at < NOW() - INTERVAL '15 minutes' THEN 1 ELSE reon_login_attempts.attempts + 1 END,
        locked_until = CASE WHEN reon_login_attempts.updated_at < NOW() - INTERVAL '15 minutes' THEN NULL WHEN reon_login_attempts.attempts + 1 >= 5 THEN NOW() + INTERVAL '15 minutes' ELSE reon_login_attempts.locked_until END,
        updated_at = NOW()`;
    throw new Error("ইমেইল বা পাসওয়ার্ড সঠিক নয়।");
  }
  await sql`DELETE FROM reon_login_attempts WHERE email = ${email}`;
  return { id: user.id, email: user.email, name: user.name, role: user.role, isActive: true } satisfies PublicUser;
}
export async function createSession(user: PublicUser) {
  await ensureAuthSchema();
  const now = Math.floor(Date.now() / 1000);
  const sessionId = randomUUID();
  const token = await signSession({ sub: user.id, email: user.email, name: user.name, role: user.role, sid: sessionId, iat: now, exp: now + 60 * 60 }, requireSecret());
  await getSql()`INSERT INTO reon_sessions (id, user_id, token_hash, expires_at) VALUES (${sessionId}::uuid, ${user.id}::uuid, ${tokenHash(token)}, NOW() + INTERVAL '1 hour')`;
  return token;
}
export async function getUserForToken(token: string | undefined): Promise<PublicUser | null> {
  if (!token || authSecret().length < 32) return null;
  const claims = await verifySession(token, authSecret());
  if (!claims) return null;
  await ensureAuthSchema();
  const rows = (await getSql()`SELECT u.id::text, u.email, u.name, u.role, u.is_active
    FROM reon_sessions s JOIN reon_users u ON u.id = s.user_id
    WHERE s.id = ${claims.sid}::uuid AND s.token_hash = ${tokenHash(token)} AND s.user_id = ${claims.sub}::uuid AND s.expires_at > NOW() AND u.is_active = TRUE LIMIT 1`) as unknown as Array<{ id: string; email: string; name: string; role: AuthRole; is_active: boolean }>;
  const user = rows[0];
  if (!user || !roles.includes(user.role)) return null;
  return { id: user.id, email: user.email, name: user.name, role: user.role, isActive: user.is_active } as PublicUser;
}
export async function getCurrentUser(): Promise<PublicUser | null> {
  const jar = await cookies();
  return getUserForToken(jar.get(AUTH_COOKIE)?.value);
}
export async function requireUserRole(allowed: AuthRole[]): Promise<PublicUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("লগইন প্রয়োজন।");
  if (!allowed.includes(user.role)) throw new Error("এই কাজের অনুমতি নেই।");
  return user;
}
export async function revokeSession(token?: string) {
  if (!token || authSecret().length < 32 || !process.env.DATABASE_URL) return;
  await ensureAuthSchema();
  await getSql()`DELETE FROM reon_sessions WHERE token_hash = ${tokenHash(token)}`;
}
export async function listUsers() {
  await ensureAuthSchema();
  return await getSql()`SELECT id::text, email, name, role, is_active AS "isActive", created_at AS "createdAt" FROM reon_users ORDER BY created_at DESC` as unknown as Array<PublicUser & { createdAt: string }>;
}
export async function addUser(input: { email: string; name: string; role: AuthRole; password: string }) {
  await ensureAuthSchema();
  if (!roles.includes(input.role)) throw new Error("অনুমোদিত role নির্বাচন করুন।");
  const email = input.email.trim().toLowerCase();
  const name = input.name.trim();
  if (!/^\S+@\S+\.\S+$/.test(email) || !name || name.length > 120) throw new Error("সঠিক ইমেইল ও নাম দিন।");
  const id = randomUUID();
  await getSql()`INSERT INTO reon_users (id, email, name, role, password_hash) VALUES (${id}::uuid, ${email}, ${name}, ${input.role}, ${hashPassword(input.password)})`;
  return { id, email, name, role: input.role, isActive: true } satisfies PublicUser;
}
export async function setUserActive(id: string, isActive: boolean) {
  await ensureAuthSchema();
  const sql = getSql();
  if (!isActive) {
    const target = await sql`SELECT role, is_active FROM reon_users WHERE id = ${id}::uuid LIMIT 1` as unknown as Array<{ role: AuthRole; is_active: boolean }>;
    if (target[0]?.role === "admin" && target[0].is_active) {
      const admins = await sql`SELECT COUNT(*)::int AS count FROM reon_users WHERE role = 'admin' AND is_active = TRUE` as unknown as { count: number }[];
      if (Number(admins[0]?.count ?? 0) <= 1) throw new Error("শেষ সক্রিয় admin account নিষ্ক্রিয় করা যাবে না।");
    }
  }
  await sql`UPDATE reon_users SET is_active = ${isActive}, updated_at = NOW() WHERE id = ${id}::uuid`;
  if (!isActive) await sql`DELETE FROM reon_sessions WHERE user_id = ${id}::uuid`;
}
