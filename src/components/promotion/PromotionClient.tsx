"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Badge, Section } from "@/components/ui";
import type { ClassRoom, Student } from "@/lib/types";
import { toBn } from "@/lib/format";

export default function PromotionClient({ classes, students }: { classes: ClassRoom[]; students: Student[] }) {
  const router = useRouter();
  const [from, setFrom] = useState(classes[2]?.id ?? classes[0]?.id ?? "");
  const [to, setTo] = useState(classes[3]?.id ?? classes[1]?.id ?? "");
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const list = useMemo(() => students.filter(s => s.status === "active" && s.classId === from), [students, from]);
  async function promote() {
    if (!selected.length || !to || from === to) return;
    if (!window.confirm(`${selected.length} জন শিক্ষার্থীকে ${classes.find(c => c.id === to)?.name} শ্রেণিতে পদোন্নতি দেবেন?`)) return;
    setBusy(true); setMessage("");
    try {
      const res = await fetch("/api/manage", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "promote", data: { studentIds: selected, sourceClassId: from, classId: to } }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "পদোন্নতি সম্পন্ন হয়নি");
      setMessage(`✓ ${toBn(data.promoted)} জন শিক্ষার্থীকে পদোন্নতি দেওয়া হয়েছে।`); setSelected([]); router.refresh();
    } catch (e) { setMessage(e instanceof Error ? e.message : "অনুরোধ ব্যর্থ হয়েছে"); }
    finally { setBusy(false); }
  }
  const allSelected = list.length > 0 && selected.length === list.length;
  return <div className="space-y-4"><div className="grid gap-3 sm:grid-cols-3"><div className="card p-4"><p className="text-xs text-gray-500">বর্তমান শিক্ষার্থী</p><p className="mt-1 text-2xl font-bold">{toBn(students.filter(s => s.status === "active").length)}</p></div><div className="card p-4"><p className="text-xs text-gray-500">পদোন্নতির বছর</p><p className="mt-1 text-2xl font-bold">২০২৭</p></div><div className="card p-4"><p className="text-xs text-gray-500">নির্বাচিত</p><p className="mt-1 text-2xl font-bold text-brand-600">{toBn(selected.length)}</p></div></div>
    <Section title="শ্রেণি পদোন্নতি"><div className="grid gap-3 sm:grid-cols-2"><div><label className="label">বর্তমান শ্রেণি</label><select className="input" value={from} onChange={e => { setFrom(e.target.value); setSelected([]); setMessage(""); }}>{classes.map(c => <option value={c.id} key={c.id}>{c.name}</option>)}</select></div><div><label className="label">পরবর্তী শ্রেণি</label><select className="input" value={to} onChange={e => setTo(e.target.value)}>{classes.map(c => <option value={c.id} key={c.id}>{c.name}</option>)}</select></div></div>
      <div className="mt-4 flex items-center justify-between"><p className="text-sm text-gray-500">{classes.find(c => c.id === from)?.name} — {toBn(list.length)} জন</p><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={allSelected} onChange={e => setSelected(e.target.checked ? list.map(s => s.id) : [])} className="accent-brand-600"/>সব নির্বাচন</label></div>
      <div className="mt-3 max-h-96 overflow-y-auto rounded-lg border"><table className="w-full text-right"><thead className="sticky top-0 bg-gray-50"><tr><th className="th">নির্বাচন</th><th className="th">রোল</th><th className="th">শিক্ষার্থী</th><th className="th">শাখা</th><th className="th">অবস্থা</th></tr></thead><tbody className="divide-y">{list.map(s => <tr key={s.id}><td className="td"><input type="checkbox" checked={selected.includes(s.id)} onChange={e => setSelected(p => e.target.checked ? [...p, s.id] : p.filter(x => x !== s.id))} className="accent-brand-600"/></td><td className="td">{s.roll}</td><td className="td font-medium">{s.name}</td><td className="td">{s.section}</td><td className="td"><Badge color="green">সক্রিয়</Badge></td></tr>)}</tbody></table>{list.length === 0 && <p className="p-5 text-center text-sm text-gray-500">এই শ্রেণিতে সক্রিয় শিক্ষার্থী নেই।</p>}</div>
      {message && <p role="status" className={`mt-3 text-sm ${message.startsWith("✓") ? "text-emerald-700" : "text-red-600"}`}>{message}</p>}
      <div className="mt-4 flex justify-end"><button className="btn-primary" onClick={promote} disabled={!selected.length || !to || from === to || busy}>{busy ? "পদোন্নতি হচ্ছে…" : `⬆ ${toBn(selected.length)} জনকে পদোন্নতি দিন`}</button></div>
    </Section></div>;
}
