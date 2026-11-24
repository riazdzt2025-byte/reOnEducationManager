"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { FeePayment } from "@/lib/types";
export default function SalaryPayButton({ id, paid }: { id: string; paid: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function pay() {
    if (!window.confirm("এই বেতন পরিশোধ হিসেবে চিহ্নিত করবেন?")) return;
    setBusy(true);
    try {
      const res = await fetch("/api/manage", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "salary-payment", id, data: { method: "bank" satisfies FeePayment["method"] } }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "পেমেন্ট সংরক্ষণ ব্যর্থ");
      router.refresh();
    } catch (e) { window.alert(e instanceof Error ? e.message : "পেমেন্ট সংরক্ষণ ব্যর্থ"); }
    finally { setBusy(false); }
  }
  return <button className="btn-primary !py-1 text-xs" disabled={busy} onClick={paid ? () => window.print() : pay}>{busy ? "সংরক্ষণ…" : paid ? "Payslip" : "পরিশোধ"}</button>;
}
