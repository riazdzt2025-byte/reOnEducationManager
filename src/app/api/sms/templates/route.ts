import { NextResponse } from "next/server";
import { ensureDatabaseReady, flushData, logActivity, mutate, nextId } from "@/lib/store";

export async function POST(req: Request) {
  await ensureDatabaseReady();
  const body = (await req.json()) as { name: string; body: string; category: string };
  if (!body?.name || !body?.body) return NextResponse.json({ error: "তথ্য আবশ্যক" }, { status: 400 });
  mutate((d) => {
    d.smsTemplates.unshift({ id: nextId("tpl"), name: body.name, body: body.body, category: body.category || "সাধারণ" });
  });
  logActivity("Demo Admin", `SMS টেমপ্লেট “${body.name}” তৈরি করেছেন`);
  await flushData();
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await ensureDatabaseReady();
  mutate((d) => { d.smsTemplates = d.smsTemplates.filter((x) => x.id !== id); });
  await flushData();
  return NextResponse.json({ ok: true });
}
