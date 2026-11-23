import "server-only";
import type { AppData } from "./types";
import { makeSeedData } from "./seed";

// Simple server-side store. Seeded once per process; mutations persist in memory
// for the lifetime of the dev server (enough for the reference UI build).

const globalStore = globalThis as unknown as { __eduStore?: AppData };

function getStore(): AppData {
  if (!globalStore.__eduStore) {
    globalStore.__eduStore = makeSeedData();
  }
  return globalStore.__eduStore;
}

export function getData(): AppData {
  return getStore();
}

export function mutate(fn: (d: AppData) => void): AppData {
  const d = getStore();
  fn(d);
  return d;
}

export function resetData(): AppData {
  globalStore.__eduStore = makeSeedData();
  return globalStore.__eduStore;
}

let idCounter = 100000;
export function nextId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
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
