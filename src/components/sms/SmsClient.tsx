"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Badge, Modal, Section, StatCard } from "@/components/ui";
import { formatBnDate, formatBnMoney, toBn } from "@/lib/format";
import type { ClassRoom, SmsLog, SmsTemplate, Student } from "@/lib/types";

const TABS = ["প্রিপেইড", "কনভার্সেশন", "ভাষানি", "টেমপ্লেট"];

export default function SmsClient({
  students,
  classes,
  templates,
  logs,
  balance,
}: {
  students: Student[];
  classes: ClassRoom[];
  templates: SmsTemplate[];
  logs: SmsLog[];
  balance: number;
}) {
  const router = useRouter();
  const [tab, setTab] = useState("প্রিপেইড");
  const [selected, setSelected] = useState<string[]>([]);
  const [classId, setClassId] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [templateOpen, setTemplateOpen] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [templateBody, setTemplateBody] = useState("");
  const [templateCategory, setTemplateCategory] = useState("সাধারণ");

  const visibleStudents = useMemo(
    () => (classId ? students.filter((s) => s.classId === classId) : students),
    [students, classId]
  );

  function selectClass(id: string) {
    setClassId(id);
    setSelected([]);
  }
  function toggle(id: string) {
    setSelected((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  }
  function toggleAll() {
    const ids = visibleStudents.map((s) => s.id);
    setSelected((p) => (ids.every((id) => p.includes(id)) ? p.filter((id) => !ids.includes(id)) : [...new Set([...p, ...ids])]));
  }
  function useTemplate(t: SmsTemplate) {
    setMessage(t.body);
    setTab("প্রিপেইড");
  }

  async function send() {
    setError("");
    if (!selected.length) return setError("অন্তত একজন প্রাপক নির্বাচন করুন");
    if (!message.trim()) return setError("মেসেজ লিখুন");
    setBusy(true);
    const res = await fetch("/api/sms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipients: selected, message }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error || "পাঠানো যায়নি");
    setSelected([]);
    setMessage("");
    setSent(true);
    router.refresh();
    setTimeout(() => setSent(false), 3000);
  }

  async function saveTemplate() {
    if (!templateName.trim() || !templateBody.trim()) return;
    setBusy(true);
    await fetch("/api/sms/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: templateName, body: templateBody, category: templateCategory }),
    });
    setBusy(false);
    setTemplateOpen(false);
    setTemplateName("");
    setTemplateBody("");
    router.refresh();
  }

  async function removeTemplate(id: string) {
    await fetch(`/api/sms/templates?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  const contacts = selected.map((id) => students.find((s) => s.id === id)).filter(Boolean);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon="💳" accent="emerald" label="SMS ব্যালেন্স" value={formatBnMoney(balance)} sub="প্রিপেইড" />
        <StatCard icon="👥" accent="brand" label="সক্রিয় প্রাপক" value={toBn(students.length)} sub="শিক্ষার্থী" />
        <StatCard icon="✉️" accent="sky" label="আজ পাঠানো" value={toBn(logs.filter((l) => l.date === "2026-11-23").reduce((n, l) => n + l.recipients, 0))} sub="প্রাপক" />
        <StatCard icon="📋" accent="amber" label="টেমপ্লেট" value={toBn(templates.length)} sub="সংরক্ষিত" />
      </div>

      <div className="flex flex-wrap items-center gap-1 rounded-xl bg-white p-1 shadow-sm">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${tab === t ? "bg-brand-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "টেমপ্লেট" ? (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button className="btn-primary" onClick={() => setTemplateOpen(true)}>＋ নতুন টেমপ্লেট</button>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {templates.map((t) => (
              <article key={t.id} className="card flex flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-gray-900">{t.name}</h3>
                    <Badge color="brand">{t.category}</Badge>
                  </div>
                  <button onClick={() => removeTemplate(t.id)} className="rounded p-1.5 text-red-500 hover:bg-red-50" title="মুছুন">🗑</button>
                </div>
                <p className="mt-3 flex-1 rounded-lg bg-gray-50 p-3 text-sm leading-relaxed text-gray-600">{t.body}</p>
                <div className="mt-3 flex gap-2">
                  <button className="btn-primary flex-1 justify-center" onClick={() => useTemplate(t)}>✉️ বাংলায় পাঠান</button>
                  <button className="btn-ghost" onClick={() => { setTemplateName(t.name); setTemplateBody(t.body); setTemplateCategory(t.category); setTemplateOpen(true); }}>✏️</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : tab === "কনভার্সেশন" || tab === "ভাষানি" ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <Section title="প্রাপক নির্বাচন" className="lg:col-span-1">
            <label className="label">শ্রেণি</label>
            <select className="input" value={classId} onChange={(e) => selectClass(e.target.value)}>
              <option value="">সব শ্রেণি</option>
              {classes.map((c) => <option value={c.id} key={c.id}>{c.name}</option>)}
            </select>
            <div className="mt-3 max-h-72 space-y-1 overflow-y-auto">
              {visibleStudents.slice(0, 60).map((s) => (
                <label key={s.id} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-gray-50">
                  <input type="checkbox" checked={selected.includes(s.id)} onChange={() => toggle(s.id)} className="accent-brand-600" />
                  <span className="flex-1 text-sm text-gray-700">{s.name}</span>
                  <span className="text-[10px] text-gray-400">{s.phone}</span>
                </label>
              ))}
            </div>
          </Section>
          <Section title={tab === "ভাষানি" ? "মেসেজ পাঠান" : "নতুন conversation"} className="lg:col-span-2">
            <p className="mb-3 text-sm text-gray-500">{toBn(selected.length)} জন নির্বাচিত</p>
            <textarea className="input min-h-36" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="আপনার মেসেজ লিখুন…" />
            <div className="mt-3 flex justify-end">
              <button className="btn-primary" onClick={send} disabled={busy}>{busy ? "পাঠানো হচ্ছে…" : "✉️ পাঠান"}</button>
            </div>
          </Section>
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-5">
          <Section title="প্রাপক নির্বাচন" className="xl:col-span-2">
            <div className="grid gap-2 sm:grid-cols-2">
              <div>
                <label className="label">শ্রেণি</label>
                <select className="input" value={classId} onChange={(e) => selectClass(e.target.value)}>
                  <option value="">সব শ্রেণি</option>
                  {classes.map((c) => <option value={c.id} key={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="flex items-end">
                <button className="btn-ghost w-full justify-center" onClick={toggleAll}>☑ সব নির্বাচন ({toBn(visibleStudents.length)})</button>
              </div>
            </div>
            <div className="mt-3 max-h-[420px] divide-y divide-gray-50 overflow-y-auto rounded-lg border border-gray-100">
              {visibleStudents.map((s) => (
                <label key={s.id} className="flex cursor-pointer items-center gap-2 px-3 py-2 hover:bg-brand-50/50">
                  <input type="checkbox" checked={selected.includes(s.id)} onChange={() => toggle(s.id)} className="accent-brand-600" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-800">{s.name}</p>
                    <p className="text-[11px] text-gray-400">{classes.find((c) => c.id === s.classId)?.name} · {s.roll}</p>
                  </div>
                  <span className="text-xs text-gray-500">{s.fatherPhone || s.phone}</span>
                </label>
              ))}
            </div>
          </Section>

          <Section title="মেসেজ লিখুন" className="xl:col-span-3">
            {error && <div className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>}
            {sent && <div className="mb-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">✅ SMS সফলভাবে পাঠানো হয়েছে</div>}
            <div className="mb-3 flex flex-wrap gap-2">
              {templates.slice(0, 4).map((t) => (
                <button key={t.id} className="btn-ghost !py-1.5 text-xs" onClick={() => useTemplate(t)}>{t.name}</button>
              ))}
            </div>
            <textarea className="input min-h-40" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="প্রিয় অভিভাবক, ..." />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400">
              <span>অক্ষর: {toBn(message.length)} · আনুমানিক খরচ: {formatBnMoney(selected.length * 0.5)}</span>
              <span>সাপোর্টেড: {"{শিক্ষার্থীর নাম}, {পরিমাণ}, {স্কুলের নাম}"}</span>
            </div>
            {contacts.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1">
                {contacts.slice(0, 8).map((s) => <Badge key={s!.id} color="sky">{s!.name}</Badge>)}
                {contacts.length > 8 && <Badge color="gray">+{toBn(contacts.length - 8)} জন</Badge>}
              </div>
            )}
            <div className="mt-4 flex justify-end gap-2">
              <button className="btn-ghost" onClick={() => setMessage("")}>মুছুন</button>
              <button className="btn-primary" onClick={send} disabled={busy}>{busy ? "পাঠানো হচ্ছে…" : `✉️ ${toBn(selected.length)} জনকে পাঠান`}</button>
            </div>
          </Section>
        </div>
      )}

      <Section title="সাম্প্রতিক SMS রিপোর্ট" extra={<Badge color="brand">{toBn(logs.length)} রেকর্ড</Badge>}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-right">
            <thead className="bg-gray-50"><tr><th className="th">তারিখ</th><th className="th">প্রাপক</th><th className="th">মেসেজ</th><th className="th">অবস্থা</th><th className="th">ব্যালেন্স</th></tr></thead>
            <tbody className="divide-y divide-gray-50">
              {logs.map((l) => <tr key={l.id}><td className="td">{formatBnDate(l.date)}</td><td className="td">{toBn(l.recipients)} জন</td><td className="td max-w-xs truncate">{l.body}</td><td className="td"><Badge color={l.status === "sent" ? "green" : "red"}>{l.status === "sent" ? "পাঠানো হয়েছে" : "ব্যর্থ"}</Badge></td><td className="td">{formatBnMoney(l.balanceAfter)}</td></tr>)}
            </tbody>
          </table>
        </div>
      </Section>

      <Modal open={templateOpen} onClose={() => setTemplateOpen(false)} title="নতুন SMS টেমপ্লেট">
        <div className="space-y-3">
          <div><label className="label">টেমপ্লেটের নাম</label><input className="input" value={templateName} onChange={(e) => setTemplateName(e.target.value)} /></div>
          <div><label className="label">বিভাগ</label><select className="input" value={templateCategory} onChange={(e) => setTemplateCategory(e.target.value)}>{["সাধারণ", "ফি", "উপস্থিতি", "পরীক্ষা", "ভর্তি"].map((x) => <option key={x}>{x}</option>)}</select></div>
          <div><label className="label">মেসেজ</label><textarea className="input min-h-32" value={templateBody} onChange={(e) => setTemplateBody(e.target.value)} /></div>
          <p className="text-xs text-gray-400">ভেরিয়েবল: {"{শিক্ষার্থীর নাম}, {পরিমাণ}, {স্কুলের নাম}"}</p>
          <div className="flex justify-end gap-2"><button className="btn-ghost" onClick={() => setTemplateOpen(false)}>বাতিল</button><button className="btn-primary" onClick={saveTemplate} disabled={busy}>সংরক্ষণ করুন</button></div>
        </div>
      </Modal>
    </div>
  );
}
