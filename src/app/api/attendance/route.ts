import { NextResponse } from "next/server";
import { ensureDatabaseReady, flushData, logActivity, mutate, nextId } from "@/lib/store";
import type { AttendanceStatus } from "@/lib/types";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || !["admin", "office", "teacher"].includes(user.role)) return NextResponse.json({ error: "অনুমতি নেই" }, { status: user ? 403 : 401 });
  const body = (await req.json()) as {
    date: string;
    classId: string;
    section: string;
    records: Record<string, AttendanceStatus>;
  };

  if (!body?.date || !body?.records) {
    return NextResponse.json({ error: "invalid payload" }, { status: 400 });
  }
  await ensureDatabaseReady();

  mutate((d) => {
    for (const [studentId, status] of Object.entries(body.records)) {
      const id = `at-${body.date}-${studentId}`;
      const existing = d.attendance.find((a) => a.id === id);
      if (existing) {
        existing.status = status;
      } else {
        d.attendance.push({
          id: nextId("at"),
          date: body.date,
          studentId,
          classId: body.classId,
          section: body.section,
          status,
        });
      }
    }
  });

  const total = Object.keys(body.records).length;
  logActivity(user.name, `${toBnSafe(total)} জন শিক্ষার্থীর উপস্থিতি সংরক্ষণ করেছেন`);
  await flushData();

  return NextResponse.json({ ok: true });
}

function toBnSafe(n: number): string {
  const bn = ["০","১","২","৩","৪","৫","৬","৭","৮","৯"];
  return String(n).replace(/[0-9]/g, (d) => bn[+d]);
}
