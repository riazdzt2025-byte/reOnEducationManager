"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui";
import type { HostelAllocation } from "@/lib/types";
export default function HostelRentButton({ allocation, due, selectedMonth }: { allocation: HostelAllocation; due: number; selectedMonth: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false); const [month, setMonth] = useState(new Date().toISOString().slice(0, 7)); const [amount, setAmount] = useState(due); const [method, setMethod] = useState("cash"); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/manage", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "hostel-payment", data: { allocationId: allocation.id, month, amount, method } }) });
      const data = await res.json(); if (!res.ok) throw new Error(data.error || "আদায় সংরক্ষণ ব্যর্থ");
      setOpen(false); router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "আদায় ব্যর্থ"); }
    finally { setBusy(false); }
  }
  return <><button className="btn-primary !py-1 text-xs" disabled={due <= 0} onClick={() => { setAmount(due); setMonth(selectedMonth); setOpen(true); }}>{due > 0 ? "আদায়" : "পরিশোধিত"}</button><Modal open={open} onClose={() => !busy && setOpen(false)} title="হোস্টেল ভাড়া আদায়"><div className="space-y-3"><div><label className="label">মাস</label><input className="input" type="month" value={month} onChange={e => setMonth(e.target.value)}/></div><div><label className="label">আদায় (৳) · বকেয়া ৳{due}</label><input className="input" type="number" min="1" max={due} value={amount} onChange={e => setAmount(Number(e.target.value))}/></div><div><label className="label">পেমেন্ট মাধ্যম</label><select className="input" value={method} onChange={e => setMethod(e.target.value)}><option value="cash">নগদ</option><option value="bkash">বিকাশ</option><option value="nagad">নগদ (মোবাইল)</option><option value="rocket">রকেট</option><option value="bank">ব্যাংক</option></select></div>{error && <p className="text-sm text-red-600">{error}</p>}<div className="flex justify-end gap-2"><button className="btn-ghost" disabled={busy} onClick={() => setOpen(false)}>বাতিল</button><button className="btn-primary" disabled={busy || amount <= 0 || amount > due || !month} onClick={save}>{busy ? "সংরক্ষণ…" : "ভাড়া আদায়"}</button></div></div></Modal></>;
}
