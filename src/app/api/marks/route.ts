import { NextResponse } from "next/server";
import { ensureDatabaseReady, flushData, logActivity, mutate, nextId } from "@/lib/store";

export async function POST(req: Request) {
  const body = (await req.json()) as { examId: string; values: Record<string, number> };
  if (!body?.examId || !body.values) return NextResponse.json({ error: "invalid" }, { status: 400 });
  await ensureDatabaseReady();
  mutate((d) => {
    for (const [key, marks] of Object.entries(body.values)) {
      const [studentId, subjectId] = key.split(":");
      const found = d.marks.find((m) => m.examId === body.examId && m.studentId === studentId && m.subjectId === subjectId);
      if (found) found.marks = Number(marks);
      else d.marks.push({ id: nextId("mk"), examId: body.examId, studentId, subjectId, marks: Number(marks) });
    }
  });
  logActivity("Demo Admin", "পরীক্ষার মার্ক এন্ট্রি সংরক্ষণ করেছেন");
  await flushData();
  return NextResponse.json({ ok: true });
}
