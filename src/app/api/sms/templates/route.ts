import { NextResponse } from "next/server";
import { ensureDatabaseReady, flushData, logActivity, mutate, nextId } from "@/lib/store";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "প্রশাসনিক অনুমতি প্রয়োজন" }, { status: user ? 403 : 401 });
  await ensureDatabaseReady();
  const body = (await req.json()) as { name: string; body: string; category: string };
  if (!body?.name || !body?.body) return NextResponse.json({ error: "তথ্য আবশ্যক" }, { status: 400 });
  mutate((d) => {
    d.smsTemplates.unshift({ id: nextId("tpl"), name: body.name, body: body.body, category: body.category || "সাধারণ" });
  });
  logActivity(user.name, `SMS টেমপ্লেট “${body.name}” তৈরি করেছেন`);
  await flushData();
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "প্রশাসনিক অনুমতি প্রয়োজন" }, { status: user ? 403 : 401 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await ensureDatabaseReady();
  mutate((d) => { d.smsTemplates = d.smsTemplates.filter((x) => x.id !== id); });
  await flushData();
  return NextResponse.json({ ok: true });
}
