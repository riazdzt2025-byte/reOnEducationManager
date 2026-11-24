import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  BellRing,
  BookOpenCheck,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  CircleAlert,
  FileBarChart2,
  GraduationCap,
  MessageSquareText,
  Plus,
  ReceiptText,
  UsersRound,
  Wallet,
} from "lucide-react";
import { getData } from "@/lib/store";
import { formatBnMoney, toBn } from "@/lib/format";
import { AreaChart, Donut, Section, StatCard } from "@/components/ui";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const d = getData();
  const activeStudents = d.students.filter((s) => s.status === "active");
  const recentDate = [...new Set(d.attendance.map((a) => a.date))].sort().pop() ?? "2026-11-23";
  const attendanceRows = d.attendance.filter((a) => a.date === recentDate);
  const present = attendanceRows.filter((a) => a.status === "present").length;
  const attendanceRate = attendanceRows.length ? Math.round((present / attendanceRows.length) * 100) : 0;
  const monthPayments = d.feePayments.filter((p) => p.month === "2026-11");
  const paidStudentIds = new Set(monthPayments.map((p) => p.studentId));
  const dueStudents = activeStudents.filter((s) => !paidStudentIds.has(s.id));
  const dueAmount = dueStudents.reduce((sum, s) => sum + s.monthlyFee, 0);
  const totalIncome = d.income.reduce((sum, x) => sum + x.amount, 0);
  const totalExpenses = d.expenses.reduce((sum, x) => sum + x.amount, 0);
  const net = totalIncome - totalExpenses;

  const topStudents = (() => {
    const exam = d.exams.find((e) => e.status === "completed");
    if (!exam) return [];
    return activeStudents
      .filter((s) => s.classId === exam.classId)
      .map((student) => {
        const marks = d.marks.filter((m) => m.examId === exam.id && m.studentId === student.id);
        const average = marks.length ? marks.reduce((sum, m) => sum + m.marks, 0) / marks.length : 0;
        return { student, average };
      })
      .sort((a, b) => b.average - a.average)
      .slice(0, 5);
  })();

  // Seed demo trend until monthly accounting data is connected to persistent storage.
  const revenueTrend = [
    { label: "জানু", value: 388000 }, { label: "ফেব্রু", value: 345000 },
    { label: "মার্চ", value: 290000 }, { label: "এপ্রিল", value: 420000 },
    { label: "মে", value: 382000 }, { label: "জুন", value: 315000 },
    { label: "জুলাই", value: 398000 }, { label: "আগস্ট", value: 395000 },
    { label: "সেপ্টে", value: 390000 }, { label: "অক্টো", value: 355000 },
    { label: "নভে", value: totalIncome || 372000 },
  ];

  const shortcuts = [
    { label: "নতুন ভর্তি", href: "/students/admission", icon: Plus, tone: "violet" },
    { label: "উপস্থিতি নিন", href: "/attendance", icon: CalendarDays, tone: "teal" },
    { label: "ফি আদায়", href: "/accounts/fees", icon: ReceiptText, tone: "amber" },
    { label: "SMS পাঠান", href: "/sms", icon: MessageSquareText, tone: "blue" },
    { label: "রিপোর্ট দেখুন", href: "/reports", icon: FileBarChart2, tone: "rose" },
  ];

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Welcome banner — screenshot uses one wide purple gradient with quick actions */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#7040e5] via-[#7139e7] to-[#6125d2] px-5 py-4 text-white shadow-[0_8px_24px_rgba(100,53,213,.18)] sm:px-6 sm:py-5">
        <div className="pointer-events-none absolute -right-8 -top-20 h-52 w-52 rounded-full border-[26px] border-white/[0.055]" />
        <div className="pointer-events-none absolute right-36 top-6 h-28 w-28 rounded-full bg-white/[0.035] blur-sm" />
        <div className="relative flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
          <div>
            <p className="text-[12px] font-medium text-violet-100">২৩ নভেম্বর ২০২৬ · সোমবার</p>
            <h2 className="mt-0.5 text-xl font-bold sm:text-[23px]">স্বাগতম, Demo Admin</h2>
            <p className="mt-1 text-xs text-violet-100/90">আপনার প্রতিষ্ঠানের আজকের সংক্ষিপ্ত চিত্র এখানে দেখুন।</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { label: "শিক্ষার্থী", href: "/students", icon: UsersRound },
              { label: "ফি আদায়", href: "/accounts/fees", icon: Wallet },
              { label: "উপস্থিতি", href: "/attendance", icon: CheckCircle2 },
              { label: "রিপোর্ট", href: "/reports", icon: FileBarChart2 },
            ].map(({ label, href, icon: Icon }) => (
              <Link key={label} href={href} className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/[0.12] px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20">
                <Icon size={14} strokeWidth={2} /> {label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard icon={<GraduationCap size={20} strokeWidth={2} />} accent="brand" label="মোট শিক্ষার্থী" value={toBn(activeStudents.length)} sub={`${toBn(d.students.length - activeStudents.length)} জন নিষ্ক্রিয়`} />
        <StatCard icon={<CheckCircle2 size={19} strokeWidth={2} />} accent="emerald" label="উপস্থিতির হার" value={`${toBn(attendanceRate)}%`} sub={`${toBn(present)} জন আজ উপস্থিত`} />
        <StatCard icon={<Wallet size={19} strokeWidth={2} />} accent="sky" label="মাসিক আয়" value={formatBnMoney(totalIncome)} sub="চলতি মাসের আদায়" />
        <StatCard icon={<CircleAlert size={19} strokeWidth={2} />} accent="amber" label="মোট বকেয়া" value={formatBnMoney(dueAmount)} sub={`${toBn(dueStudents.length)} জন শিক্ষার্থীর বকেয়া`} />
      </div>

      {/* Main chart with concise follow-up tasks */}
      <div className="grid gap-4 xl:grid-cols-3">
        <Section title="মাসিক আয়ের প্রবণতা" className="xl:col-span-2" extra={<div className="flex items-center gap-1.5 text-[11px] text-gray-500"><span className="h-2 w-2 rounded-full bg-[#159b8e]" /> মোট আদায় <span className="mr-2 font-bold text-gray-800">{formatBnMoney(totalIncome)}</span></div>}>
          <div className="mb-1 flex items-center justify-between text-[11px] text-gray-400"><span>আয় (টাকা)</span><span>২০২৬ অর্থবছর</span></div>
          <AreaChart data={revenueTrend} height={220} />
        </Section>

        <Section title="আজকের কাজ" extra={<span className="rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-semibold text-violet-700">দ্রুত লিংক</span>}>
          <div className="space-y-2">
            {shortcuts.map(({ label, href, icon: Icon, tone }) => {
              const toneClasses: Record<string, string> = {
                violet: "bg-violet-50 text-violet-600",
                teal: "bg-teal-50 text-teal-600",
                amber: "bg-amber-50 text-amber-600",
                blue: "bg-sky-50 text-sky-600",
                rose: "bg-rose-50 text-rose-600",
              };
              return <Link key={label} href={href} className="group flex items-center gap-3 rounded-xl border border-[#f0eff5] px-3 py-2.5 transition hover:border-violet-200 hover:bg-violet-50/40">
                <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${toneClasses[tone]}`}><Icon size={17} strokeWidth={1.9} /></span>
                <span className="flex-1 text-[13px] font-semibold text-gray-700">{label}</span>
                <ChevronLeft size={15} className="text-gray-300 transition group-hover:text-violet-500" />
              </Link>;
            })}
          </div>
          <div className="mt-3 rounded-xl bg-[#f7f5fc] p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-gray-700"><BellRing size={15} className="text-amber-500" /> মনে করিয়ে দিচ্ছি</div>
            <p className="mt-1 text-[11px] leading-relaxed text-gray-500">{toBn(dueStudents.length)} জন শিক্ষার্থীর চলতি মাসের ফি বকেয়া রয়েছে।</p>
            <Link href="/accounts/fees" className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-violet-700">বকেয়া তালিকা দেখুন <ChevronLeft size={13} /></Link>
          </div>
        </Section>
      </div>

      {/* Attendance analytics and top performers */}
      <div className="grid gap-4 lg:grid-cols-5">
        <Section title="সাম্প্রতিক উপস্থিতি" className="lg:col-span-2" extra={<Link href="/attendance" className="text-[11px] font-semibold text-violet-700 hover:underline">বিস্তারিত</Link>}>
          <Donut
            centerValue={`${toBn(attendanceRate)}%`}
            centerLabel="উপস্থিত"
            segments={[
              { label: "উপস্থিত", value: attendanceRows.filter((a) => a.status === "present").length, color: "#14a38b" },
              { label: "অনুপস্থিত", value: attendanceRows.filter((a) => a.status === "absent").length, color: "#e46b5d" },
              { label: "দেরি", value: attendanceRows.filter((a) => a.status === "late").length, color: "#f0a83b" },
              { label: "ছুটি", value: attendanceRows.filter((a) => a.status === "leave").length, color: "#5797d5" },
            ]}
          />
        </Section>

        <Section title="সর্বোচ্চ ফলাফল অর্জনকারী" className="lg:col-span-3" extra={<Link href="/exams/results" className="text-[11px] font-semibold text-violet-700 hover:underline">সব ফলাফল</Link>}>
          <div className="divide-y divide-[#f1f0f5]">
            {topStudents.map(({ student, average }, i) => (
              <div key={student.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${i === 0 ? "bg-amber-100 text-amber-700" : i === 1 ? "bg-slate-100 text-slate-600" : "bg-violet-50 text-violet-700"}`}>{toBn(i + 1)}</span>
                <div className="min-w-0 flex-1"><p className="truncate text-[13px] font-semibold text-gray-800">{student.name}</p><p className="text-[10px] text-gray-400">{d.classes.find((c) => c.id === student.classId)?.name} · রোল {student.roll}</p></div>
                <div className="w-24"><div className="text-right text-[11px] font-bold text-[#128c79]">{toBn(average.toFixed(1))}%</div><div className="mt-1 h-1.5 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full bg-[#159b8e]" style={{ width: `${average}%` }} /></div></div>
              </div>
            ))}
            {topStudents.length === 0 && <p className="py-5 text-center text-xs text-gray-400">এখনো ফলাফল প্রকাশিত হয়নি</p>}
          </div>
        </Section>
      </div>

      {/* Finance summary and activity */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Section title="আয়-ব্যয়ের সারাংশ" extra={<Link href="/accounts/fees" className="text-[11px] font-semibold text-violet-700">বিস্তারিত দেখুন</Link>}>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-emerald-50/80 p-4"><div className="flex items-center gap-2 text-[11px] font-medium text-emerald-700"><ArrowUpRight size={15} /> মোট আয়</div><p className="mt-2 text-lg font-bold text-emerald-800">{formatBnMoney(totalIncome)}</p></div>
            <div className="rounded-xl bg-rose-50/80 p-4"><div className="flex items-center gap-2 text-[11px] font-medium text-rose-700"><ArrowDownRight size={15} /> মোট ব্যয়</div><p className="mt-2 text-lg font-bold text-rose-800">{formatBnMoney(totalExpenses)}</p></div>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-xl border border-[#efedf4] px-4 py-3"><span className="text-xs text-gray-500">নিট ব্যালেন্স</span><span className={`text-sm font-bold ${net >= 0 ? "text-[#168c72]" : "text-rose-600"}`}>{formatBnMoney(net)}</span></div>
        </Section>

        <Section title="সাম্প্রতিক কার্যক্রম" extra={<BookOpenCheck size={16} className="text-violet-500" />}>
          <div className="space-y-2.5">
            {d.activities.slice(0, 4).map((a) => (
              <div key={a.id} className="flex items-start gap-3">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-violet-500 ring-4 ring-violet-50" />
                <div className="min-w-0 flex-1"><p className="text-[12px] leading-relaxed text-gray-700">{a.action}</p><p className="mt-0.5 text-[10px] text-gray-400">{a.at} · {a.user}</p></div>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}
