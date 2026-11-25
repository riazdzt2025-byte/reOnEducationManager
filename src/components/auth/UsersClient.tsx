"use client";
import { useEffect, useState } from "react";
import type { AuthRole } from "@/lib/auth-token";
type ManagedUser = { id: string; name: string; email: string; role: AuthRole; isActive: boolean; createdAt?: string };
const roleLabels: Record<AuthRole, string> = { admin: "প্রশাসক", office: "অফিস", accounts: "হিসাব বিভাগ", teacher: "শিক্ষক" };
export default function UsersClient() {
  const [users, setUsers] = useState<ManagedUser[]>([]); const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [role, setRole] = useState<AuthRole>("office"); const [password, setPassword] = useState(""); const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false);
  async function load() { const res = await fetch("/api/auth/users", { cache: "no-store" }); const data = await res.json(); if (res.ok) setUsers(data.users); else setMessage(data.error || "Account list load হয়নি"); }
  useEffect(() => { void load(); }, []);
  async function create(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    try { const res = await fetch("/api/auth/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, role, password }) }); const data = await res.json(); if (!res.ok) throw new Error(data.error || "Account তৈরি হয়নি"); setMessage(`✓ ${data.user.email} account তৈরি হয়েছে।`); setName(""); setEmail(""); setPassword(""); await load(); }
    catch (e) { setMessage(e instanceof Error ? e.message : "Account তৈরি হয়নি"); }
    finally { setBusy(false); }
  }
  async function toggle(user: ManagedUser) {
    setBusy(true); setMessage("");
    try { const res = await fetch("/api/auth/users", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: user.id, isActive: !user.isActive }) }); const data = await res.json(); if (!res.ok) throw new Error(data.error || "পরিবর্তন হয়নি"); await load(); }
    catch (e) { setMessage(e instanceof Error ? e.message : "পরিবর্তন হয়নি"); }
    finally { setBusy(false); }
  }
  return <div className="space-y-4"><section className="card p-5"><h2 className="font-bold">নতুন ব্যবহারকারী</h2><p className="mt-1 text-sm text-gray-500">প্রতিটি কর্মীর জন্য আলাদা account দিন; shared password ব্যবহার করবেন না।</p><form onSubmit={create} className="mt-4 grid gap-3 sm:grid-cols-2"><div><label className="label">নাম</label><input className="input" required maxLength={120} value={name} onChange={e => setName(e.target.value)}/></div><div><label className="label">ইমেইল</label><input className="input" type="email" required value={email} onChange={e => setEmail(e.target.value)}/></div><div><label className="label">Role</label><select className="input" value={role} onChange={e => setRole(e.target.value as AuthRole)}>{Object.entries(roleLabels).map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></div><div><label className="label">প্রাথমিক পাসওয়ার্ড (কমপক্ষে ১২ অক্ষর)</label><input className="input" type="password" minLength={12} required autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)}/></div><div className="sm:col-span-2 flex justify-end"><button className="btn-primary" disabled={busy}>{busy ? "সংরক্ষণ হচ্ছে…" : "Account তৈরি করুন"}</button></div></form>{message && <p role="status" className="mt-3 text-sm text-gray-700">{message}</p>}</section>
    <section className="card overflow-x-auto"><h2 className="p-4 font-bold">School accounts</h2><table className="w-full min-w-[650px] text-right"><thead className="bg-gray-50"><tr>{["নাম", "ইমেইল", "Role", "অবস্থা", "কাজ"].map(x => <th className="th" key={x}>{x}</th>)}</tr></thead><tbody className="divide-y">{users.map(user => <tr key={user.id}><td className="td font-semibold">{user.name}</td><td className="td">{user.email}</td><td className="td">{roleLabels[user.role]}</td><td className="td">{user.isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}</td><td className="td"><button disabled={busy} className={user.isActive ? "btn-ghost !py-1 text-xs" : "btn-primary !py-1 text-xs"} onClick={() => toggle(user)}>{user.isActive ? "নিষ্ক্রিয় করুন" : "সক্রিয় করুন"}</button></td></tr>)}</tbody></table>{!users.length && <p className="p-4 text-sm text-gray-500">কোনো user নেই। Admin bootstrap সম্পন্ন হয়েছে কি না দেখুন।</p>}</section>
  </div>;
}
