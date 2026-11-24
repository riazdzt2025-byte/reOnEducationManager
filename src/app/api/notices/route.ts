import { NextResponse } from "next/server";
import { ensureDatabaseReady, flushData, logActivity, mutate, nextId } from "@/lib/store";

export async function POST(req: Request) {
  const body = (await req.json()) as { title: string; body: string; audience: string };
  if (!body?.title || !body?.body) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  await ensureDatabaseReady();
  mutate((d) => {
    d.notices.unshift({
      id: nextId("n"),
      title: body.title,
      body: body.body,
      date: new Date().toISOString().slice(0, 10),
      audience: body.audience || "all",
      published: true,
      createdBy: "Demo Admin",
    });
  });
  logActivity("Demo Admin", `নোটিশ “${body.title}” প্রকাশ করেছেন`);
  await flushData();
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await ensureDatabaseReady();
  mutate((d) => {
    d.notices = d.notices.filter((n) => n.id !== id);
  });
  logActivity("Demo Admin", `নোটিশ #${id} মুছে ফেলেছেন`);
  await flushData();
  return NextResponse.json({ ok: true });
}
