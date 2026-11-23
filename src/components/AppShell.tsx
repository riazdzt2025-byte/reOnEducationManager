"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Sidebar from "./Sidebar";

const TITLES: { match: RegExp; title: string }[] = [
  { match: /^\/$/, title: "ড্যাশবোর্ড" },
  { match: /^\/students\/admission/, title: "ভর্তি" },
  { match: /^\/students/, title: "শিক্ষার্থীর তথ্য" },
  { match: /^\/exams\/questions/, title: "প্রশ্ন ব্যাংক" },
  { match: /^\/exams\/marks/, title: "মার্ক এন্ট্রি" },
  { match: /^\/exams\/results/, title: "ফলাফল" },
  { match: /^\/exams/, title: "পরীক্ষা ও ফলাফল" },
  { match: /^\/staff/, title: "শিক্ষক/কর্মী" },
  { match: /^\/academic\/subjects/, title: "বিষয়" },
  { match: /^\/academic\/classes/, title: "শ্রেণি ও শাখা" },
  { match: /^\/academic\/routine/, title: "রুটিন" },
  { match: /^\/academic\/lesson-plan/, title: "পাঠ-সংকল্প" },
  { match: /^\/academic/, title: "শিক্ষা ও একাডেমিক" },
  { match: /^\/accounts\/fees/, title: "ফি ও আদায়" },
  { match: /^\/accounts/, title: "আয়-ব্যয়" },
  { match: /^\/hostel/, title: "হোস্টেল" },
  { match: /^\/transport/, title: "যাতায়াত" },
  { match: /^\/attendance/, title: "উপস্থিতি" },
  { match: /^\/sms/, title: "SMS" },
  { match: /^\/notices/, title: "নোটিশ বোর্ড" },
  { match: /^\/documents/, title: "ডকুমেন্ট" },
  { match: /^\/promotion/, title: "পদোন্নতি" },
  { match: /^\/discipline/, title: "অনুশাসন" },
  { match: /^\/settings/, title: "সেটিংস" },
  { match: /^\/reports/, title: "রিপোর্ট ও PDF" },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<"bn" | "en">("bn");

  const title =
    TITLES.find((t) => t.match.test(pathname))?.title ?? "ড্যাশবোর্ড";

  return (
    <div className="min-h-screen">
      <Sidebar open={open} onClose={() => setOpen(false)} />

      <div className="lg:mr-72">
        {/* top notice bar (matches reference) */}
        <div className="flex items-center justify-between bg-emerald-700 px-4 py-2 text-xs text-white">
          <div className="flex items-center gap-3">
            <Link href="/" className="hidden items-center gap-1 rounded bg-white/20 px-2 py-0.5 font-medium sm:inline-flex">
              ← ড্যাশবোর্ড
            </Link>
            <span className="hidden truncate md:inline">
              🎓 স্মার্ট স্কুল ম্যানেজমেন্ট সিস্টেম — শিক্ষার্থী, কর্মী, ফি ও পরীক্ষা সহ সম্পূর্ণ স্কুল ব্যবস্থাপনা
            </span>
          </div>
          <Link
            href="/students/admission"
            className="rounded-md bg-white/15 px-3 py-1 font-semibold hover:bg-white/25"
          >
            নিবন্ধন/ভর্তি ফরম খুলুন
          </Link>
        </div>

        {/* page header */}
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-gray-200 bg-white/95 px-4 py-3 backdrop-blur">
          <button
            onClick={() => setOpen(true)}
            className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
            aria-label="মেনু"
          >
            ☰
          </button>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            {title.slice(0, 1)}
          </div>
          <h1 className="flex-1 text-lg font-bold text-gray-900">{title}</h1>

          <div className="flex items-center gap-2">
            <div className="hidden rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold text-white sm:block">
              ডেমো
            </div>
            <div className="flex overflow-hidden rounded-full border border-gray-200 text-xs font-semibold">
              <button
                onClick={() => setLang("bn")}
                className={`px-3 py-1.5 ${lang === "bn" ? "bg-brand-600 text-white" : "bg-white text-gray-600"}`}
              >
                বাংলা
              </button>
              <button
                onClick={() => setLang("en")}
                className={`px-3 py-1.5 ${lang === "en" ? "bg-brand-600 text-white" : "bg-white text-gray-600"}`}
              >
                English
              </button>
            </div>
            <button className="relative rounded-full p-2 text-gray-600 hover:bg-gray-100">
              🔔
              <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                3
              </span>
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
