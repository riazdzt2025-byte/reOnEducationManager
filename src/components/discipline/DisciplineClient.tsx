"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Modal, Section, Badge } from "@/components/ui";
import type { ClassRoom, DisciplineRecord, Student } from "@/lib/types";
import { formatBnDate, toBn } from "@/lib/format";

export default function DisciplineClient({ students, classes, records }: { students: Student[]; classes: ClassRoom[]; records: DisciplineRecord[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [studentId, setStudent] = useState(students[0]?.id ?? "");
  const [type, setType] = useState("দেরিতে উপস্থিতি");
  const [description, setDescription] = useState("");
  const [actionTaken, setActionTaken] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function add() {
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/manage", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "discipline", data: { studentId, type, description, action: actionTaken } }) });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "রেকর্ড সংরক্ষণ করা যায়নি");
      setOpen(false); setDescription(""); setActionTaken(""); router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "অনুরোধ ব্যর্থ"); }
    finally { setBusy(false); }
  }
  return <div className="space-y-4">
    <div className="card flex flex-wrap items-center gap-2 p-3"><input className="input max-w-xs" placeholder="শিক্ষার্থী/ঘটনা খুঁজুন"/><select className="input max-w-[180px]"><option>সব ধরন</option><option>দেরিতে উপস্থিতি</option><option>শৃঙ্খলা ভঙ্গ</option></select><button className="btn-primary">🔍 খুঁজুন</button><div className="flex-1"/><button className="btn-primary" onClick={() => setOpen(true)}>＋ ঘটনা যোগ করুন</button></div>
    <Section title="অনুশাসন রেকর্ড" extra={<Badge color="brand">{toBn(records.length)} ঘটনা</Badge>}><div className="overflow-x-auto"><table className="w-full min-w-[700px] text-right"><thead className="bg-gray-50"><tr>{["তারিখ", "শিক্ষার্থী", "শ্রেণি", "ঘটনার ধরন", "বিবরণ", "গৃহীত ব্যবস্থা"].map(x => <th className="th" key={x}>{x}</th>)}</tr></thead><tbody className="divide-y">{records.map(r => { const s = students.find(x => x.id === r.studentId); return <tr key={r.id}><td className="td">{formatBnDate(r.date)}</td><td className="td font-semibold">{s?.name ?? "অজানা শিক্ষার্থী"}</td><td className="td">{classes.find(c => c.id === s?.classId)?.name ?? "—"}</td><td className="td"><Badge color="amber">{r.type}</Badge></td><td className="td">{r.description}</td><td className="td">{r.action || "—"}</td></tr>; })}</tbody></table>{records.length === 0 && <p className="p-6 text-center text-sm text-gray-500">এখনও কোনো রেকর্ড নেই।</p>}</div></Section>
    <Modal open={open} onClose={() => !busy && setOpen(false)} title="নতুন অনুশাসন ঘটনা"><div className="space-y-3"><div><label className="label">শিক্ষার্থী</label><select className="input" value={studentId} onChange={e => setStudent(e.target.value)}>{students.filter(s => s.status === "active").map(s => <option key={s.id} value={s.id}>{s.name} — {classes.find(c => c.id === s.classId)?.name}</option>)}</select></div><div><label className="label">ঘটনার ধরন</label><select className="input" value={type} onChange={e => setType(e.target.value)}>{["দেরিতে উপস্থিতি", "শৃঙ্খলা ভঙ্গ", "অনুপস্থিতি", "অন্যান্য"].map(x => <option key={x}>{x}</option>)}</select></div><div><label className="label">বিবরণ</label><textarea className="input" value={description} onChange={e => setDescription(e.target.value)} /></div><div><label className="label">গৃহীত ব্যবস্থা</label><input className="input" value={actionTaken} onChange={e => setActionTaken(e.target.value)} /></div>{error && <p className="text-sm text-red-600">{error}</p>}<div className="flex justify-end gap-2"><button className="btn-ghost" disabled={busy} onClick={() => setOpen(false)}>বাতিল</button><button className="btn-primary" disabled={busy || !description.trim()} onClick={add}>{busy ? "সংরক্ষণ…" : "সংরক্ষণ"}</button></div></div></Modal>
  </div>;
}
