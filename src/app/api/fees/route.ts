import { NextResponse } from "next/server";
import { ensureDatabaseReady, flushData, logActivity, mutate, nextId } from "@/lib/store";

export async function POST(req: Request) {
  const body = (await req.json()) as {
    studentId: string;
    amount: number;
    method: "cash" | "bkash" | "nagad" | "rocket" | "bank";
    month: string;
  };
  if (!body?.studentId || !(body.amount > 0)) {
    return NextResponse.json({ error: "শিক্ষার্থী ও সঠিক পরিমাণ দিন" }, { status: 400 });
  }
  await ensureDatabaseReady();
  let receiptNo = "";
  mutate((d) => {
    const seq = d.feePayments.length + 1001;
    receiptNo = `RC-${seq}`;
    d.feePayments.unshift({
      id: nextId("fp"),
      receiptNo,
      studentId: body.studentId,
      date: new Date().toISOString().slice(0, 10),
      amount: Number(body.amount),
      method: body.method || "cash",
      feeHeadId: "fh-1",
      month: body.month || new Date().toISOString().slice(0, 7),
      receivedBy: "Demo Admin",
    });
  });
  logActivity("Demo Admin", `ফি আদায় করেছেন — রসিদ ${receiptNo}`);
  await flushData();
  return NextResponse.json({ ok: true, receiptNo });
}
