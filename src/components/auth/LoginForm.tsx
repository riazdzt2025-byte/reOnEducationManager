"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
export default function LoginForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [error, setError] = useState(""); const [busy, setBusy] = useState(false); const [ready, setReady] = useState<boolean | null>(null); const [hasAdmin, setHasAdmin] = useState(false);
  useEffect(() => { fetch("/api/auth/status", { cache: "no-store" }).then(r => r.json()).then(x => { setReady(Boolean(x.configured)); setHasAdmin(Boolean(x.hasAdmin)); }).catch(() => setReady(false)); }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "লগইন ব্যর্থ হয়েছে।");
      const roleHome: Record<string, string> = { admin: "/", office: "/students", accounts: "/accounts", teacher: "/attendance" };
      const target = nextPath === "/" ? (roleHome[data.user?.role] ?? "/") : nextPath;
      router.replace(target.startsWith("/") && !target.startsWith("//") ? target : "/"); router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "লগইন ব্যর্থ হয়েছে।"); }
    finally { setBusy(false); }
  }
  return <main className="flex min-h-screen items-center justify-center bg-[#f4f4fa] p-4"><div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-6 shadow-xl sm:p-8"><div className="mb-6 text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-xl font-bold text-white">re</div><h1 className="mt-4 text-2xl font-bold text-gray-900">reOnEduMan</h1><p className="mt-1 text-sm text-gray-500">স্কুল ব্যবস্থাপনা প্যানেলে প্রবেশ করুন</p></div>
    {ready === false && <div role="status" className="mb-4 rounded-xl bg-amber-50 p-3 text-sm leading-6 text-amber-900">লগইন চালুর জন্য Vercel Environment Variables-এ <b>AUTH_SECRET</b>, <b>INITIAL_ADMIN_EMAIL</b> ও <b>INITIAL_ADMIN_PASSWORD</b> যোগ করে নতুন deployment দিন। Secret বা password কারও সঙ্গে শেয়ার করবেন না।</div>}
    {ready && !hasAdmin && <div role="status" className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">প্রথম admin account তৈরি হয়নি। Vercel-এ initial admin-এর email ও password variable যাচাই করে পুনরায় deploy করুন।</div>}
    {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <form onSubmit={submit} className="space-y-4"><div><label className="label" htmlFor="email">ইমেইল</label><input id="email" type="email" autoComplete="username" required className="input" value={email} onChange={e => setEmail(e.target.value)} /></div><div><label className="label" htmlFor="password">পাসওয়ার্ড</label><input id="password" type="password" autoComplete="current-password" required className="input" value={password} onChange={e => setPassword(e.target.value)} /></div><button type="submit" disabled={busy || ready === false || !hasAdmin} className="btn-primary w-full justify-center py-2.5">{busy ? "প্রবেশ করা হচ্ছে…" : "নিরাপদে লগইন"}</button></form>
    <p className="mt-6 border-t pt-4 text-center text-xs leading-5 text-gray-500">Software Developed &amp; Maintained by Habibur Rahman Riaz<br/>Asst. IT Officer, PKFSC</p>
  </div></main>;
}
