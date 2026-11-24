"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { SchoolSettings } from "@/lib/types";

export default function SettingsClient({ settings }: { settings: SchoolSettings }) {
  const router = useRouter();
  const [s, setS] = useState(settings);
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("প্রতিষ্ঠান");
  const set = (k: keyof SchoolSettings, v: string) => setS(p => ({ ...p, [k]: v }));
  async function save() {
    setBusy(true); setSaved("");
    try {
      const res = await fetch("/api/manage", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "settings", data: s }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "সেটিংস সংরক্ষণ ব্যর্থ");
      setSaved("✓ সেটিংস সফলভাবে ডেটাবেজে সংরক্ষিত হয়েছে।"); router.refresh();
    } catch (e) { setSaved(e instanceof Error ? e.message : "সেটিংস সংরক্ষণ ব্যর্থ"); }
    finally { setBusy(false); }
  }
  return <div className="space-y-4"><div className="flex flex-wrap gap-1 rounded-xl bg-white p-1 shadow-sm">{["প্রতিষ্ঠান", "SMS গেটওয়ে", "ভাষা ও সাধারণ"].map(t => <button key={t} onClick={() => setTab(t)} className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === t ? "bg-brand-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}>{t}</button>)}</div>
    {saved && <div role="status" className={`rounded-lg p-3 text-sm ${saved.startsWith("✓") ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{saved}</div>}
    <div className="card max-w-3xl p-5">{tab === "প্রতিষ্ঠান" ? <><h2 className="mb-4 font-bold">প্রতিষ্ঠানের তথ্য</h2><div className="grid gap-3 sm:grid-cols-2">{([["nameBn", "প্রতিষ্ঠানের বাংলা নাম"], ["name", "প্রতিষ্ঠানের ইংরেজি নাম"], ["eiin", "EIIN নম্বর"], ["phone", "ফোন"], ["email", "ইমেইল"], ["website", "ওয়েবসাইট"], ["address", "ঠিকানা"], ["motto", "নীতিবাক্য"]] as [keyof SchoolSettings, string][]).map(([k, l]) => <div key={k}><label className="label">{l}</label><input className="input" value={String(s[k] ?? "")} onChange={e => set(k, e.target.value)} /></div>)}</div></> : tab === "SMS গেটওয়ে" ? <><h2 className="mb-2 font-bold">SMS সার্ভার কনফিগারেশন</h2><p className="mb-4 text-sm text-gray-500">SMS পাঠাতে আপনার গেটওয়ে প্রদানকারীর তথ্য দিন। গোপন API key এখানে সংরক্ষণ করবেন না।</p><div className="grid gap-3 sm:grid-cols-2">{([["smsServer", "সার্ভার অ্যাড্রেস"], ["smsPort", "পোর্ট"], ["smsSender", "সেন্ডার নাম"]] as [keyof SchoolSettings, string][]).map(([k, l]) => <div key={k}><label className="label">{l}</label><input className="input" value={String(s[k] ?? "")} onChange={e => set(k, e.target.value)} /></div>)}</div><div className="mt-4 rounded-lg bg-brand-50 p-3 text-xs text-brand-700">SMS API সংযোগের জন্য প্রদানকারীর API key/server config প্রয়োজন হবে। API key পরিবেশ ভেরিয়েবলে রাখুন, স্কুল সেটিংসে নয়।</div></> : <><h2 className="mb-4 font-bold">ভাষা ও সাধারণ সেটিংস</h2><label className="label">ডিফল্ট ভাষা</label><select className="input max-w-xs"><option>বাংলা</option><option>English</option></select></>}
      <div className="mt-5 flex justify-end"><button className="btn-primary" disabled={busy} onClick={save}>{busy ? "সংরক্ষণ হচ্ছে…" : "✓ সংরক্ষণ করুন"}</button></div></div></div>;
}
