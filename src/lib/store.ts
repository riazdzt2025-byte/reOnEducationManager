import "server-only";
import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import type { AppData } from "./types";
import { makeSeedData } from "./seed";

type DatabaseStatus = {
  configured: boolean;
  connected: boolean;
  mode: "neon" | "demo" | "fallback";
  lastSavedAt: string | null;
  error?: string;
};

type StoreGlobals = typeof globalThis & {
  __eduStore?: AppData;
  __eduDbInit?: Promise<void>;
  __eduDbWriteQueue?: Promise<void>;
  __eduDbRevision?: number;
  __eduDbStatus?: DatabaseStatus;
  __eduSql?: ReturnType<typeof neon>;
};

const globals = globalThis as StoreGlobals;

function getStore(): AppData {
  if (!globals.__eduStore) globals.__eduStore = makeSeedData();
  return globals.__eduStore;
}

function connectionString(): string | null {
  const url = process.env.DATABASE_URL?.trim();
  return url ? url : null;
}

function getSql() {
  const url = connectionString();
  if (!url) return null;
  if (!globals.__eduSql) globals.__eduSql = neon(url);
  return globals.__eduSql;
}

/**
 * Creates the single-row JSONB store in Neon on first run, then hydrates the
 * app's existing domain store from it. With no DATABASE_URL, demo memory mode
 * remains available so a fresh clone can still start without credentials.
 */
export async function ensureDatabaseReady(): Promise<void> {
  const url = connectionString();
  if (!url) {
    globals.__eduDbStatus = {
      configured: false,
      connected: false,
      mode: "demo",
      lastSavedAt: null,
    };
    getStore();
    return;
  }

  if (globals.__eduDbInit) {
    await globals.__eduDbInit;
    return;
  }

  globals.__eduDbInit = (async () => {
    try {
      const sql = getSql();
      if (!sql) throw new Error("DATABASE_URL is empty");

      await sql`
        CREATE TABLE IF NOT EXISTS education_app_state (
          id SMALLINT PRIMARY KEY CHECK (id = 1),
          payload JSONB NOT NULL,
          revision BIGINT NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`ALTER TABLE education_app_state ADD COLUMN IF NOT EXISTS revision BIGINT NOT NULL DEFAULT 0`;

      const rows = (await sql`SELECT payload, revision, updated_at FROM education_app_state WHERE id = 1`) as unknown as Array<{
        payload: AppData | string;
        revision: number | string;
        updated_at: string | null;
      }>;
      if (rows.length > 0) {
        globals.__eduDbRevision = Number(rows[0].revision);
        const payload = rows[0].payload as AppData | string;
        const saved = typeof payload === "string" ? JSON.parse(payload) as Partial<AppData> : payload as Partial<AppData>;
        const restored = { ...makeSeedData(), ...saved, discipline: saved.discipline ?? [], lessonPlans: saved.lessonPlans ?? [], hostelPayments: saved.hostelPayments ?? [] };
        if (restored.settings.website === "bdeducationmanager.com") restored.settings.website = "https://re-on-education-manager.vercel.app";
        if (restored.settings.email === "info@bdeducationmanager.com") restored.settings.email = "";
        if (restored.settings.smsServer === "bdeducationmanager.com") restored.settings.smsServer = "";
        globals.__eduStore = restored;
        globals.__eduDbStatus = {
          configured: true,
          connected: true,
          mode: "neon",
          lastSavedAt: rows[0].updated_at ? new Date(rows[0].updated_at as string).toISOString() : null,
        };
      } else {
        const seed = makeSeedData();
        await sql`
          INSERT INTO education_app_state (id, payload)
          VALUES (1, ${JSON.stringify(seed)}::jsonb)
          ON CONFLICT (id) DO NOTHING
        `;
        globals.__eduStore = seed;
        globals.__eduDbRevision = 0;
        globals.__eduDbStatus = {
          configured: true,
          connected: true,
          mode: "neon",
          lastSavedAt: null,
        };
      }
    } catch (error) {
      const message = "Neon connection failed. Check DATABASE_URL and Neon project status.";
      globals.__eduDbStatus = {
        configured: true,
        connected: false,
        mode: "fallback",
        lastSavedAt: globals.__eduDbStatus?.lastSavedAt ?? null,
        error: message,
      };
      // A configured production database must fail closed; never serve seed/demo
      // records when the real school database could not be read.
      throw new Error(message, { cause: error });
    }
  })();

  await globals.__eduDbInit;
}

export function getData(): AppData {
  return getStore();
}

export function mutate(fn: (d: AppData) => void): AppData {
  const d = getStore();
  fn(d);
  return d;
}

/** Persist the latest full app state. A single-row JSONB store is intentional
 * for this prototype; it can later be split into normalized relational tables. */
export async function flushData(): Promise<boolean> {
  await ensureDatabaseReady();
  const status = globals.__eduDbStatus;
  if (!status?.configured) return false;
  if (!status.connected) {
    throw new Error(status.error || "Neon database is not connected");
  }

  const sql = getSql();
  if (!sql) return false;
  const snapshot = JSON.stringify(getStore());
  const expectedRevision = globals.__eduDbRevision ?? 0;
  const write = (globals.__eduDbWriteQueue ?? Promise.resolve()).then(async () => {
    const rows = await sql`
      UPDATE education_app_state
      SET payload = ${snapshot}::jsonb, revision = revision + 1, updated_at = NOW()
      WHERE id = 1 AND revision = ${expectedRevision}
      RETURNING revision
    ` as unknown as { revision: number | string }[];
    if (!rows.length) {
      globals.__eduStore = undefined;
      globals.__eduDbInit = undefined;
      throw new Error("STALE_SCHOOL_DATA_REVISION");
    }
    globals.__eduDbRevision = Number(rows[0].revision);
  });
  globals.__eduDbWriteQueue = write.catch(() => undefined);

  try {
    await write;
    globals.__eduDbStatus = {
      configured: true,
      connected: true,
      mode: "neon",
      lastSavedAt: new Date().toISOString(),
    };
    return true;
  } catch (error) {
    if (error instanceof Error && error.message === "STALE_SCHOOL_DATA_REVISION") {
      throw new Error("অন্য একটি session-এ স্কুলের তথ্য পরিবর্তিত হয়েছে। সর্বশেষ তথ্য লোড করে আবার চেষ্টা করুন।");
    }
    const message = "Neon write failed. Check the database connection and project status.";
    globals.__eduDbStatus = {
      configured: true,
      connected: false,
      mode: "fallback",
      lastSavedAt: globals.__eduDbStatus?.lastSavedAt ?? null,
      error: message,
    };
    throw error;
  }
}

export function getDatabaseStatus(): DatabaseStatus {
  if (!connectionString()) {
    return {
      configured: false,
      connected: false,
      mode: "demo",
      lastSavedAt: null,
    };
  }
  return globals.__eduDbStatus ?? {
    configured: true,
    connected: false,
    mode: "fallback",
    lastSavedAt: null,
    error: "Database connection has not been checked yet",
  };
}

export function resetData(): AppData {
  globals.__eduStore = makeSeedData();
  return globals.__eduStore;
}

export function nextId(prefix: string): string {
  return `${prefix}-${randomUUID()}`;
}

export function logActivity(user: string, action: string): void {
  mutate((d) => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    d.activities.unshift({
      id: nextId("act"),
      at: `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`,
      user,
      action,
    });
    d.activities = d.activities.slice(0, 50);
  });
}
