"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Badge, Modal, Section, StatCard } from "@/components/ui";
import ManageRecordButton, { DeleteRecordButton } from "@/components/ManageRecordButton";
import { formatBnDate, formatBnMoney, toBn } from "@/lib/format";
import type { ClassRoom, FeeHead, FeePayment, Student } from "@/lib/types";

export default function FeesClient({
  students,
  classes,
  payments,
  feeHeads,
}: {
  students: Student[];
  classes: ClassRoom[];
  payments: FeePayment[];
  feeHeads: FeeHead[];
}) {
  const router = useRouter();
  const [month, setMonth] = useState("2026-11");
  const [classId, setClassId] = useState("");
  const [query, setQuery] = useState("");
  const [paying, setPaying] = useState<Student | null>(null);
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState<FeePayment["method"]>("cash");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const active = students.filter((s) => s.status === "active");
  const monthPayments = payments.filter((p) => p.month === month);
  const paidIds = new Set(monthPayments.map((p) => p.studentId));
  const filtered = useMemo(() => active.filter((s) => {
    const matchesClass = !classId || s.classId === classId;
    const text = `${s.name} ${s.admissionNo} ${s.fatherName}`.toLowerCase();
    return matchesClass && text.includes(query.toLowerCase());
  }), [active, classId, query]);
  const collected = monthPayments.reduce((sum, p) => sum + p.amount, 0);
  const dueCount = filtered.filter((s) => !paidIds.has(s.id)).length;
  const feeHeadFields = [
    { key: "name", label: "ফি-এর নাম", required: true },
    { key: "amount", label: "পরিমাণ (৳)", type: "number" as const },
    { key: "frequency", label: "মেয়াদ", type: "select" as const, options: [{ value: "monthly", label: "মাসিক" }, { value: "one-time", label: "এককালীন" }, { value: "quarterly", label: "ত্রৈমাসিক" }, { value: "yearly", label: "বার্ষিক" }] },
    { key: "classId", label: "শ্রেণি", type: "select" as const, options: [{ value: "", label: "সকল শ্রেণি" }, ...classes.map((c) => ({ value: c.id, label: c.name }))] },
  ];

  function openPay(s: Student) {
    setPaying(s);
    setAmount(s.monthlyFee);
    setNotice("");
  }
  async function collect() {
    if (!paying) return;
    setBusy(true);
    const res = await fetch("/api/fees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId: paying.id, amount, method, month }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setNotice(data.error || "আদায় ব্যর্থ");
    setNotice(`✅ আদায় সম্পন্ন — রসিদ ${data.receiptNo}`);
    router.refresh();
    setTimeout(() => setPaying(null), 900);
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon="৳" accent="emerald" label="এই মাসে আদায়" value={formatBnMoney(collected)} />
        <StatCard icon="👥" accent="brand" label="মোট শিক্ষার্থী" value={toBn(active.length)} />
        <StatCard icon="✅" accent="sky" label="পরিশোধ করেছে" value={toBn(monthPayments.length)} />
        <StatCard icon="⚠️" accent="red" label="বকেয়া (ফিল্টার)" value={toBn(dueCount)} />
      </div>

      <div className="flex flex-wrap gap-1 rounded-xl bg-white p-1 shadow-sm">
        {["সংগ্রহ", "বকেয়া", "ফি কাঠামো", "লেনদেন"].map((t, i) => (
          <a key={t} href={i === 2 ? "#fee-heads" : i === 3 ? "#transactions" : i === 1 ? "#dues" : "#collection"} className={`rounded-lg px-4 py-2 text-sm font-semibold ${i === 0 ? "bg-brand-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}>{t}</a>
        ))}
      </div>

      <div id="collection" className="card flex flex-wrap items-end gap-2 p-3">
        <div><label className="label">মাস</label><input type="month" className="input" value={month} onChange={(e) => setMonth(e.target.value)} /></div>
        <div><label className="label">শ্রেণি</label><select className="input" value={classId} onChange={(e) => setClassId(e.target.value)}><option value="">সব শ্রেণি</option>{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div className="min-w-48 flex-1"><label className="label">শিক্ষার্থী খুঁজুন</label><input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="নাম/ভর্তি নং/পিতার নাম" /></div>
        <button className="btn-ghost">📄 PDF</button>
        <button className="btn-ghost">⬇ Excel</button>
      </div>

      <Section title="ফি আদায় — শিক্ষার্থী তালিকা" extra={<Badge color="brand">{toBn(filtered.length)} জন</Badge>}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-right">
            <thead className="bg-gray-50"><tr><th className="th">ভর্তি নং</th><th className="th">শিক্ষার্থী</th><th className="th">শ্রেণি</th><th className="th">অভিভাবক</th><th className="th">নির্ধারিত ফি</th><th className="th">অবস্থা</th><th className="th">কাজ</th></tr></thead>
            <tbody className="divide-y divide-gray-50">{filtered.slice(0, 80).map((s) => {
              const paid = monthPayments.filter((p) => p.studentId === s.id).reduce((sum, p) => sum + p.amount, 0);
              const isPaid = paid >= s.monthlyFee;
              return <tr key={s.id} className="hover:bg-gray-50"><td className="td text-gray-400">{s.admissionNo}</td><td className="td font-semibold">{s.name}</td><td className="td">{classes.find((c) => c.id === s.classId)?.name}</td><td className="td">{s.fatherName}</td><td className="td">{formatBnMoney(s.monthlyFee)}</td><td className="td"><Badge color={isPaid ? "green" : "red"}>{isPaid ? `পরিশোধ ${formatBnMoney(paid)}` : `বকেয়া ${formatBnMoney(Math.max(0, s.monthlyFee - paid))}`}</Badge></td><td className="td"><button className="btn-primary !py-1.5 text-xs" onClick={() => openPay(s)}>৳ আদায়</button></td></tr>;
            })}</tbody>
          </table>
          {filtered.length > 80 && <p className="p-3 text-center text-xs text-gray-400">প্রথম ৮০ জন দেখানো হচ্ছে</p>}
        </div>
      </Section>

      <Section title="ফি কাঠামো" extra={<ManageRecordButton resource="feeHeads" fields={feeHeadFields} title="ফি ধরন যোগ" label="＋ ফি ধরন" buttonClass="btn-primary !py-1.5 text-xs" />}>
        <div id="fee-heads" className="overflow-x-auto"><table className="w-full min-w-[600px] text-right"><thead className="bg-gray-50"><tr><th className="th">ফি ধরন</th><th className="th">পরিমাণ (৳)</th><th className="th">মেয়াদ</th><th className="th">শ্রেণি</th><th className="th">কাজ</th></tr></thead><tbody className="divide-y divide-gray-50">{feeHeads.map((h) => <tr key={h.id}><td className="td font-medium">{h.name}</td><td className="td">{h.amount ? formatBnMoney(h.amount) : "শ্রেণিভেদে"}</td><td className="td">{h.frequency === "monthly" ? "মাসিক" : h.frequency === "one-time" ? "এককালীন" : h.frequency === "quarterly" ? "ত্রৈমাসিক" : "বার্ষিক"}</td><td className="td">{h.classId ? classes.find((c) => c.id === h.classId)?.name : "সকল শ্রেণি"}</td><td className="td"><div className="flex gap-1"><ManageRecordButton resource="feeHeads" id={h.id} fields={feeHeadFields} title="ফি ধরন সম্পাদনা" label="✏️" buttonClass="rounded p-1.5 hover:bg-gray-100" initial={{ name: h.name, amount: h.amount, frequency: h.frequency, classId: h.classId ?? "" }} /><DeleteRecordButton resource="feeHeads" id={h.id} /></div></td></tr>)}</tbody></table></div>
      </Section>

      <Section title="সাম্প্রতিক লেনদেন" extra={<span id="transactions" className="text-xs text-gray-400">{toBn(payments.length)} রেকর্ড</span>}>
        <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-right"><thead className="bg-gray-50"><tr><th className="th">রসিদ</th><th className="th">তারিখ</th><th className="th">শিক্ষার্থী</th><th className="th">মাস</th><th className="th">পরিমাণ</th><th className="th">মাধ্যম</th><th className="th">কাজ</th></tr></thead><tbody className="divide-y divide-gray-50">{payments.slice(0, 30).map((p) => <tr key={p.id}><td className="td">{p.receiptNo}</td><td className="td">{formatBnDate(p.date)}</td><td className="td">{students.find((s) => s.id === p.studentId)?.name}</td><td className="td">{p.month}</td><td className="td font-bold text-emerald-600">{formatBnMoney(p.amount)}</td><td className="td">{p.method}</td><td className="td"><button className="btn-ghost !py-1 text-xs" onClick={() => window.print()}>🖨 রসিদ</button></td></tr>)}</tbody></table></div>
      </Section>

      <Modal open={!!paying} onClose={() => setPaying(null)} title="ফি আদায়">
        {paying && <div className="space-y-3">
          <div className="rounded-lg bg-brand-50 p-3"><p className="font-bold text-gray-900">{paying.name}</p><p className="text-xs text-gray-500">{classes.find((c) => c.id === paying.classId)?.name} · {paying.admissionNo}</p></div>
          {notice && <div className="rounded-lg bg-emerald-50 p-2 text-sm text-emerald-700">{notice}</div>}
          <div><label className="label">মাস</label><input type="month" className="input" value={month} onChange={(e) => setMonth(e.target.value)} /></div>
          <div><label className="label">পরিমাণ (৳)</label><input type="number" className="input" value={amount} onChange={(e) => setAmount(Number(e.target.value))} /></div>
          <div><label className="label">পেমেন্ট মাধ্যম</label><select className="input" value={method} onChange={(e) => setMethod(e.target.value as FeePayment["method"])}><option value="cash">নগদ</option><option value="bkash">বিকাশ</option><option value="nagad">নগদ (মোবাইল)</option><option value="rocket">রকেট</option><option value="bank">ব্যাংক</option></select></div>
          <div className="flex justify-end gap-2"><button className="btn-ghost" onClick={() => setPaying(null)}>বাতিল</button><button className="btn-primary" disabled={busy} onClick={collect}>{busy ? "সংরক্ষণ…" : "✓ আদায় করুন"}</button></div>
        </div>}
      </Modal>
    </div>
  );
}
