"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import LogoutButton from "@/components/auth/LogoutButton";
import type { PublicUser } from "@/lib/auth-token";
import {
  ArrowUpCircle,
  BookOpen,
  Bus,
  CalendarCheck2,
  ChevronDown,
  ClipboardCheck,
  FileText,
  FolderOpen,
  GraduationCap,
  Hotel,
  LayoutDashboard,
  Megaphone,
  MessageSquareText,
  School,
  Settings2,
  ShieldCheck,
  ShieldAlert,
  UsersRound,
  WalletCards,
  type LucideIcon,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  children?: { href: string; label: string }[];
}

const NAV: NavItem[] = [
  { href: "/", label: "ড্যাশবোর্ড", icon: LayoutDashboard },
  { href: "/admin", label: "Admin panel", icon: ShieldCheck },
  { href: "/reports", label: "রিপোর্ট ও PDF", icon: FileText },
  {
    href: "/students", label: "শিক্ষার্থী ব্যবস্থাপনা", icon: GraduationCap,
    children: [
      { href: "/students/admission", label: "নতুন ভর্তি" },
      { href: "/students", label: "শিক্ষার্থী তালিকা" },
      { href: "/students?status=active", label: "বর্তমান শিক্ষার্থী" },
      { href: "/students?status=inactive", label: "প্রাক্তন শিক্ষার্থী" },
    ],
  },
  {
    href: "/exams", label: "পরীক্ষা ও ফলাফল", icon: ClipboardCheck,
    children: [
      { href: "/exams", label: "পরীক্ষা সমূহ" },
      { href: "/exams/questions", label: "প্রশ্ন ব্যাংক" },
      { href: "/exams/marks", label: "মার্ক এন্ট্রি" },
      { href: "/exams/results", label: "ফলাফল" },
    ],
  },
  { href: "/staff", label: "শিক্ষক ও কর্মী", icon: UsersRound },
  {
    href: "/academic", label: "শিক্ষা ও একাডেমিক", icon: BookOpen,
    children: [
      { href: "/academic/subjects", label: "বিষয়" },
      { href: "/academic/classes", label: "শ্রেণি ও শাখা" },
      { href: "/academic/routine", label: "ক্লাস রুটিন" },
      { href: "/academic/lesson-plan", label: "পাঠ পরিকল্পনা" },
    ],
  },
  {
    href: "/accounts", label: "আয় ও ব্যয়", icon: WalletCards,
    children: [
      { href: "/accounts/fees", label: "ফি ও আদায়" },
      { href: "/accounts/income", label: "আয়" },
      { href: "/accounts/expense", label: "ব্যয়" },
      { href: "/accounts/salary-sheet", label: "বেতন বিবরণী" },
      { href: "/accounts/payroll", label: "Payroll" },
    ],
  },
  {
    href: "/hostel", label: "হোস্টেল", icon: Hotel,
    children: [
      { href: "/hostel/rooms", label: "কক্ষ ও আসন" },
      { href: "/hostel/students", label: "আবাসিক শিক্ষার্থী" },
      { href: "/hostel/rent", label: "ভাড়া আদায়" },
      { href: "/hostel/accounts", label: "আয়-ব্যয়" },
    ],
  },
  {
    href: "/transport", label: "যাতায়াত", icon: Bus,
    children: [
      { href: "/transport/routes", label: "রুট" },
      { href: "/transport/vehicles", label: "যানবাহন" },
      { href: "/transport/students", label: "শিক্ষার্থী বরাদ্দ" },
      { href: "/transport/fare", label: "ভাড়া" },
    ],
  },
  { href: "/attendance", label: "উপস্থিতি", icon: CalendarCheck2 },
  { href: "/sms", label: "SMS", icon: MessageSquareText },
  { href: "/notices", label: "নোটিশ বোর্ড", icon: Megaphone },
  { href: "/documents", label: "ডকুমেন্ট", icon: FolderOpen },
  { href: "/promotion", label: "পদোন্নতি", icon: ArrowUpCircle },
  { href: "/discipline", label: "শৃঙ্খলা ব্যবস্থাপনা", icon: ShieldAlert },
  { href: "/settings", label: "সেটিংস", icon: Settings2 },
  { href: "/settings/users", label: "ব্যবহারকারী", icon: UsersRound },
];

export default function Sidebar({ open, onClose, user }: { open: boolean; onClose: () => void; user: PublicUser | null }) {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState<string[]>([]);
  const rolePaths: Record<Exclude<PublicUser["role"], "admin">, string[]> = {
    office: ["/students", "/attendance", "/notices", "/documents", "/promotion", "/discipline", "/reports", "/sms"],
    accounts: ["/accounts", "/hostel", "/reports"],
    teacher: ["/students", "/attendance", "/exams", "/academic/routine", "/academic/lesson-plan", "/reports"],
  };
  const canSee = (href: string) => user?.role === "admin" || (!!user && rolePaths[user.role].some((p) => href === p || href.startsWith(`${p}/`)));
  const visibleNav = useMemo(() => NAV.flatMap((item) => {
    if (!user) return [];
    if (user.role === "admin") return [item];
    if (item.children) {
      const children = item.children.filter((child) => canSee(child.href.split("?")[0]));
      return children.length ? [{ ...item, children }] : [];
    }
    return canSee(item.href) ? [item] : [];
  }), [user]);

  useEffect(() => {
    const active = NAV.find((n) => n.children?.some((c) => c.href.split("?")[0] === pathname));
    if (active) setExpanded((p) => p.includes(active.href) ? p : [...p, active.href]);
  }, [pathname]);

  const isActive = (href: string) => {
    const path = href.split("?")[0];
    if (path === "/") return pathname === "/";
    return pathname === path || pathname.startsWith(`${path}/`);
  };
  const toggle = (href: string) => setExpanded((p) => p.includes(href) ? p.filter((x) => x !== href) : [...p, href]);

  return (
    <>
      {open && <button aria-label="মেনু বন্ধ করুন" className="fixed inset-0 z-30 bg-slate-950/45 lg:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[258px] flex-col bg-[#25252f] text-slate-300 shadow-xl transition-transform duration-200 ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="flex h-[58px] items-center gap-2.5 border-b border-white/[0.07] px-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16a085] text-white"><School size={19} strokeWidth={2.2} /></div>
          <span className="text-[13px] font-semibold tracking-wide text-white">reOnEduMan</span>
        </div>

        <div className="mx-3 my-3 flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.045] px-3 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white text-[#333]"><School size={20} /></div>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-white">ডেমো মডেল স্কুল</p>
            <p className="mt-0.5 text-[10px] text-slate-400">EIIN · ৯৯৯৯৯৯</p>
          </div>
        </div>

        <nav className="scroll-thin flex-1 overflow-y-auto px-2.5 pb-4">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href) || !!item.children?.some((c) => isActive(c.href));
            const isOpen = expanded.includes(item.href);
            if (!item.children) return (
              <Link key={item.href} href={item.href} onClick={onClose} className={`group mb-1 flex min-h-9 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-colors ${active ? "bg-[#7139e7] text-white shadow-[0_4px_14px_rgba(111,55,229,.28)]" : "text-slate-300 hover:bg-white/[0.07] hover:text-white"}`}>
                <Icon size={16} strokeWidth={1.8} className={active ? "text-white" : "text-slate-400 group-hover:text-slate-200"} />
                <span>{item.label}</span>
              </Link>
            );
            return <div key={item.href} className="mb-1">
              <button onClick={() => toggle(item.href)} className={`group flex min-h-9 w-full items-center gap-3 rounded-lg px-3 text-left text-[13px] font-medium transition-colors ${active ? "text-white" : "text-slate-300 hover:bg-white/[0.07] hover:text-white"}`}>
                <Icon size={16} strokeWidth={1.8} className={active ? "text-[#b995ff]" : "text-slate-400 group-hover:text-slate-200"} />
                <span className="flex-1">{item.label}</span>
                <ChevronDown size={14} className={`text-slate-500 transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>
              {isOpen && <div className="mb-2 ml-[21px] mt-1 space-y-0.5 border-l border-white/10 pl-3">
                {item.children.map((child) => {
                  const childActive = isActive(child.href) && (child.href === "/" || pathname === child.href.split("?")[0]);
                  return <Link key={child.href + child.label} href={child.href} onClick={onClose} className={`flex min-h-8 items-center gap-2 rounded-md px-2.5 text-[12px] transition-colors ${childActive ? "bg-[#7139e7] font-semibold text-white" : "text-slate-400 hover:bg-white/[0.06] hover:text-white"}`}>
                    <span className={`h-1 w-1 rounded-full ${childActive ? "bg-white" : "bg-slate-600"}`} />{child.label}
                  </Link>;
                })}
              </div>}
            </div>;
          })}
        </nav>

        <div className="border-t border-white/[0.08] p-3">
          <Link href="/settings" className="mb-2 flex items-center gap-2 px-2 text-[11px] text-slate-400 hover:text-white"><Settings2 size={14} /> সেটিংস</Link>
          <div className="flex items-center gap-2.5 rounded-lg bg-white/[0.05] p-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#7441de] text-[11px] font-bold text-white">DA</div>
            <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-white">{user?.name ?? ""}</p><p className="text-[10px] text-slate-400">{{ admin: "Administrator", office: "Office", accounts: "Accounts", teacher: "Teacher" }[user?.role ?? "teacher"]}</p></div>
            <LogoutButton />
          </div>
        </div>
      </aside>
    </>
  );
}
