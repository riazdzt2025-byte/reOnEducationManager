"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Bell, ChevronDown, GraduationCap, Menu } from "lucide-react";
import Sidebar from "./Sidebar";
import LogoutButton from "@/components/auth/LogoutButton";
import type { PublicUser } from "@/lib/auth-token";

const TITLES: { match: RegExp; title: string }[] = [
  { match: /^\/$/, title: "ড্যাশবোর্ড" },
  { match: /^\/admin/, title: "Admin panel" },
  { match: /^\/students\/admission/, title: "ভর্তি" },
  { match: /^\/students/, title: "শিক্ষার্থী ব্যবস্থাপনা" },
  { match: /^\/exams\/questions/, title: "প্রশ্ন ব্যাংক" },
  { match: /^\/exams\/marks/, title: "মার্ক এন্ট্রি" },
  { match: /^\/exams\/results/, title: "ফলাফল" },
  { match: /^\/exams/, title: "পরীক্ষা ও ফলাফল" },
  { match: /^\/staff/, title: "শিক্ষক ও কর্মী" },
  { match: /^\/academic\/subjects/, title: "বিষয়" },
  { match: /^\/academic\/classes/, title: "শ্রেণি ও শাখা" },
  { match: /^\/academic\/routine/, title: "ক্লাস রুটিন" },
  { match: /^\/academic\/lesson-plan/, title: "পাঠ পরিকল্পনা" },
  { match: /^\/academic/, title: "শিক্ষা ও একাডেমিক" },
  { match: /^\/accounts\/fees/, title: "ফি ও আদায়" },
  { match: /^\/accounts/, title: "আয় ও ব্যয়" },
  { match: /^\/hostel/, title: "হোস্টেল" },
  { match: /^\/transport/, title: "যাতায়াত" },
  { match: /^\/attendance/, title: "উপস্থিতি" },
  { match: /^\/sms/, title: "SMS" },
  { match: /^\/notices/, title: "নোটিশ বোর্ড" },
  { match: /^\/documents/, title: "ডকুমেন্ট" },
  { match: /^\/promotion/, title: "পদোন্নতি" },
  { match: /^\/discipline/, title: "শৃঙ্খলা ব্যবস্থাপনা" },
  { match: /^\/settings\/users/, title: "ব্যবহারকারী" },
  { match: /^\/settings/, title: "সেটিংস" },
  { match: /^\/reports/, title: "রিপোর্ট ও PDF" },
];

export default function AppShell({ children, user }: { children: React.ReactNode; user: PublicUser | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<"bn" | "en">("bn");
  const title = TITLES.find((t) => t.match.test(pathname))?.title ?? "ড্যাশবোর্ড";
  if (pathname === "/login" || pathname === "/unauthorized") return <>{children}</>;

  return (
    <div className="min-h-screen bg-[#f4f4fa]">
      <Sidebar open={open} onClose={() => setOpen(false)} user={user} />
      <div className="min-h-screen lg:ml-[258px]">
        <div className="flex min-h-9 items-center justify-between gap-4 bg-[#12613c] px-4 py-1.5 text-[11px] text-white sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <GraduationCap size={15} className="shrink-0 text-emerald-100" />
            <span className="truncate">স্মার্ট স্কুল ম্যানেজমেন্ট সিস্টেম — শিক্ষার্থী, কর্মী, ফি ও পরীক্ষা ব্যবস্থাপনা</span>
          </div>
          <Link href="/students/admission" className="shrink-0 rounded-md border border-white/25 bg-white/10 px-2.5 py-1 font-semibold hover:bg-white/20">নতুন ভর্তি</Link>
        </div>

        <header className="sticky top-0 z-20 flex h-[62px] items-center gap-3 border-b border-[#e8e7ef] bg-white/95 px-4 backdrop-blur sm:px-6">
          <button onClick={() => setOpen(true)} className="rounded-md p-2 text-gray-500 hover:bg-gray-100 lg:hidden" aria-label="মেনু খুলুন"><Menu size={19} /></button>
          <div className="hidden h-8 w-8 items-center justify-center rounded-lg bg-[#7139e7] text-white sm:flex"><span className="text-sm font-bold">{title.slice(0, 1)}</span></div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] text-gray-400">reOnEduMan <span className="mx-1">/</span> প্যানেল</p>
            <h1 className="truncate text-[16px] font-bold leading-tight text-[#252532]">{title}</h1>
          </div>
          <div className="hidden items-center gap-1 rounded-full bg-[#f3f0fc] p-1 sm:flex">
            <button onClick={() => setLang("bn")} className={`rounded-full px-3 py-1 text-[11px] font-semibold ${lang === "bn" ? "bg-[#7139e7] text-white shadow-sm" : "text-gray-500"}`}>বাংলা</button>
            <button onClick={() => setLang("en")} className={`rounded-full px-3 py-1 text-[11px] font-semibold ${lang === "en" ? "bg-[#7139e7] text-white shadow-sm" : "text-gray-500"}`}>English</button>
          </div>
          <div className="flex items-center gap-1"><button className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"><span className="hidden sm:inline">{user?.name ?? "User"}</span><ChevronDown size={14} /></button><LogoutButton /></div>
          <button aria-label="বিজ্ঞপ্তি" className="relative rounded-lg p-2 text-gray-500 hover:bg-gray-100"><Bell size={18} /><span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" /></button>
        </header>

        <main className="mx-auto min-h-[calc(100vh-102px)] w-full max-w-[1680px] p-3 sm:p-5 xl:p-6">{children}</main>
        <footer className="border-t border-[#e8e7ef] bg-white px-4 py-3 text-center text-xs text-gray-500 sm:px-6">
          Software Developed &amp; Maintained by Habibur Rahman Riaz · Asst. IT Officer, PKFSC
        </footer>
      </div>
    </div>
  );
}
