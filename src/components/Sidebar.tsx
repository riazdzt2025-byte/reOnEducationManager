"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

interface NavItem {
  href: string;
  label: string;
  icon: string;
  children?: { href: string; label: string }[];
}

// Sidebar structure mirrors the reference screenshots (docs/modules-and-workflows.md §1)
const NAV: NavItem[] = [
  { href: "/", label: "ড্যাশবোর্ড", icon: "⊞" },
  { href: "/reports", label: "রিপোর্ট ও PDF", icon: "📄" },
  {
    href: "/students",
    label: "শিক্ষার্থীর তথ্য",
    icon: "🎓",
    children: [
      { href: "/students/admission", label: "ভর্তি" },
      { href: "/students", label: "তালিকা" },
      { href: "/students?status=active", label: "বর্তমান শিক্ষার্থী" },
      { href: "/students?status=inactive", label: "প্রাক্তন শিক্ষার্থী" },
    ],
  },
  {
    href: "/exams",
    label: "পরীক্ষা ও ফলাফল",
    icon: "📝",
    children: [
      { href: "/exams", label: "পরীক্ষা সমূহ" },
      { href: "/exams/questions", label: "প্রশ্ন ব্যাংক" },
      { href: "/exams/marks", label: "মার্ক এন্ট্রি" },
      { href: "/exams/results", label: "ফলাফল" },
    ],
  },
  { href: "/staff", label: "শিক্ষক/কর্মী", icon: "👩‍🏫" },
  {
    href: "/academic",
    label: "শিক্ষা ও একাডেমিক",
    icon: "📚",
    children: [
      { href: "/academic/subjects", label: "বিষয়" },
      { href: "/academic/classes", label: "শ্রেণি ও শাখা" },
      { href: "/academic/routine", label: "রুটিন" },
      { href: "/academic/lesson-plan", label: "পাঠ-সংকল্প" },
    ],
  },
  {
    href: "/accounts",
    label: "আয়-ব্যয়",
    icon: "৳",
    children: [
      { href: "/accounts/fees", label: "ফি ও আদায়" },
      { href: "/accounts/income", label: "আয়" },
      { href: "/accounts/expense", label: "ব্যয়" },
      { href: "/accounts/salary-sheet", label: "বেতন বিবরণী" },
      { href: "/accounts/payroll", label: "Payroll" },
    ],
  },
  {
    href: "/hostel",
    label: "হোস্টেল",
    icon: "🏠",
    children: [
      { href: "/hostel/rooms", label: "কক্স/রুম" },
      { href: "/hostel/students", label: "ছাত্রছাত্রী" },
      { href: "/hostel/rent", label: "ভাড়া" },
      { href: "/hostel/dues", label: "বকেয়া" },
      { href: "/hostel/accounts", label: "আয়-ব্যয়" },
    ],
  },
  {
    href: "/transport",
    label: "যাতায়াত",
    icon: "🚌",
    children: [
      { href: "/transport/routes", label: "রুট" },
      { href: "/transport/vehicles", label: "গাড়ি" },
      { href: "/transport/students", label: "ছাত্রছাত্রী" },
      { href: "/transport/fare", label: "ভাড়া" },
    ],
  },
  { href: "/attendance", label: "উপস্থিতি", icon: "🗓" },
  { href: "/sms", label: "SMS", icon: "✉️" },
  { href: "/notices", label: "নোটিশ বোর্ড", icon: "📢" },
  { href: "/documents", label: "ডকুমেন্ট", icon: "🗂" },
  { href: "/promotion", label: "পদোন্নতি", icon: "⬆️" },
  { href: "/discipline", label: "অনুশাসন", icon: "⚠️" },
  { href: "/settings", label: "সেটিংস", icon: "⚙️" },
];

export default function Sidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState<string[]>(() => {
    // open the group containing the active route by default
    const active = NAV.find(
      (n) =>
        n.children?.some((c) => c.href.split("?")[0] === pathname) ||
        n.href === pathname
    );
    return active ? [active.href] : [];
  });

  const isActive = (href: string) => {
    const path = href.split("?")[0];
    if (href.includes("?")) return pathname === path;
    if (path === "/") return pathname === "/";
    return pathname === path || pathname.startsWith(path + "/");
  };

  const toggle = (href: string) =>
    setExpanded((prev) =>
      prev.includes(href) ? prev.filter((h) => h !== href) : [...prev, href]
    );

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 right-0 z-40 flex w-72 transform flex-col bg-ink-900 text-gray-300 transition-transform duration-200 lg:right-auto lg:translate-x-0 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        style={{ direction: "rtl" }}
      >
        {/* brand */}
        <div className="flex items-center gap-2 px-4 py-4" style={{ direction: "ltr" }}>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-sm font-bold text-white">
            B
          </div>
          <span className="text-sm font-semibold text-white">BDEducationManager</span>
        </div>

        {/* school card */}
        <div className="mx-3 mb-3 flex items-center gap-3 rounded-xl bg-white/5 px-3 py-3" style={{ direction: "ltr" }}>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-lg">
            🏫
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">ডেমো মডেল স্কুল</p>
            <p className="truncate text-[11px] text-gray-400">EIIN: ৯৯৯৯৯৯</p>
          </div>
        </div>

        {/* nav */}
        <nav className="scroll-thin flex-1 overflow-y-auto px-3 pb-4" style={{ direction: "ltr" }}>
          {NAV.map((item) => {
            const hasKids = !!item.children;
            const activeParent =
              isActive(item.href) ||
              item.children?.some((c) => isActive(c.href));
            const openGroup = expanded.includes(item.href);

            if (!hasKids) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    activeParent
                      ? "bg-brand-600 text-white shadow"
                      : "text-gray-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="w-5 text-center text-base">{item.icon}</span>
                  {item.label}
                </Link>
              );
            }

            return (
              <div key={item.href} className="mb-1">
                <button
                  onClick={() => toggle(item.href)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    activeParent
                      ? "bg-white/10 text-white"
                      : "text-gray-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="w-5 text-center text-base">{item.icon}</span>
                  <span className="flex-1 text-right">{item.label}</span>
                  <svg
                    className={`h-4 w-4 text-gray-500 transition ${openGroup ? "rotate-180" : ""}`}
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
                {openGroup && (
                  <div className="mt-1 space-y-0.5 pr-4">
                    {item.children!.map((child) => {
                      const childActive = isActive(child.href);
                      return (
                        <Link
                          key={child.href + child.label}
                          href={child.href}
                          onClick={onClose}
                          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${
                            childActive
                              ? "bg-brand-600/90 text-white"
                              : "text-gray-400 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
                          {child.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* user footer */}
        <div className="flex items-center gap-3 border-t border-white/10 px-4 py-3" style={{ direction: "ltr" }}>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
            DA
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">Demo Admin</p>
            <p className="text-[11px] text-gray-400">Super Admin</p>
          </div>
          <button className="text-gray-400 hover:text-white" title="লগআউট">
            ⎋
          </button>
        </div>
      </aside>
    </>
  );
}
