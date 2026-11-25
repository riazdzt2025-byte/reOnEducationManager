import { NextResponse } from "next/server";
import { ensureDatabaseReady, flushData, getData, logActivity, mutate, nextId } from "@/lib/store";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || !["admin", "office"].includes(user.role)) return NextResponse.json({ error: "অনুমতি নেই" }, { status: user ? 403 : 401 });
  await ensureDatabaseReady();
  const body = (await req.json()) as {
    recipients: string[];
    message: string;
    templateId?: string;
  };
  if (!body?.message?.trim() || !body.recipients?.length) {
    return NextResponse.json({ error: "প্রাপক ও মেসেজ আবশ্যক" }, { status: 400 });
  }
  const cost = body.recipients.length * 0.5;
  const d = getData();
  if (d.smsBalance < cost) {
    return NextResponse.json({ error: "SMS ব্যালেন্স পর্যাপ্ত নয়" }, { status: 400 });
  }
  const balanceAfter = Math.round((d.smsBalance - cost) * 100) / 100;
  mutate((data) => {
    data.smsBalance = balanceAfter;
    data.smsLogs.unshift({
      id: nextId("sl"),
      date: new Date().toISOString().slice(0, 10),
      recipients: body.recipients.length,
      body: body.message,
      status: "sent",
      balanceAfter,
    });
  });
  logActivity(user.name, `${body.recipients.length} জনকে SMS পাঠিয়েছেন`);
  await flushData();
  return NextResponse.json({ ok: true, balance: balanceAfter });
}
