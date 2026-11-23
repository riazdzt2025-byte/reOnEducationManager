import Link from "next/link";
import { getData } from "@/lib/store";
import { formatBnMoney, toBn } from "@/lib/format";
import { BarChart, Donut, Section, StatCard } from "@/components/ui";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const d = getData();

  const activeStudents = d.students.filter((s) => s.status === "active");
  const today = "2026-11-23";
  const todaysAttendance = d.attendance.filter((a) => a.date === today);
  const present = todaysAttendance.filter((a) => a.status === "present").length;
  const attendanceRate = todaysAttendance.length
    ? Math.round((present / todaysAttendance.length) * 100)
    : 0;

  const totalIncome = d.income.reduce((s, x) => s + x.amount, 0);
  const todayIncome = d.income
    .filter((x) => x.date === today)
    .reduce((s, x) => s + x.amount, 0);

  // class-wise income (approx: monthly fee * active students)
  const classIncome = d.classes.map((c) => ({
    label: c.name.replace(" শ্রেণি", ""),
    value:
      activeStudents
        .filter((s) => s.classId === c.id)
        .reduce((sum, s) => sum + s.monthlyFee, 0) || 0,
  }));

  // dues: students with no payment this month
  const paidStudentIds = new Set(
    d.feePayments.filter((p) => p.month === "2026-11").map((p) => p.studentId)
  );
  const dueList = activeStudents
    .filter((s) => !paidStudentIds.has(s.id))
    .map((s) => ({ ...s, due: s.monthlyFee }))
    .sort((a, b) => b.due - a.due)
    .slice(0, 6);

  // recent admissions by month
  const admissionsByMonth = Array.from({ length: 6 }, (_, i) => {
    const month = 6 + i; // Jun..Nov
    return {
      label: ["জুন", "জুল", "আগ", "সেপ", "অক্ট", "নভ"][i],
      value: d.students.filter(
        (s) => Number(s.admissionDate.split("-")[1]) === month
      ).length,
    };
  });

  // attendance donut
  const lastDate = [...new Set(d.attendance.map((a) => a.date))].sort().pop()!;
  const lastAtt = d.attendance.filter((a) => a.date === lastDate);
  const count = (st: string) => lastAtt.filter((a) => a.status === st).length;

  // top performers (avg marks)
  const exam = d.exams.find((e) => e.status === "completed");
  const perf = exam
    ? (() => {
        const rows = activeStudents
          .filter((s) => s.classId === exam.classId)
          .map((s) => {
            const ms = d.marks.filter(
              (m) => m.examId === exam.id && m.studentId === s.id
            );
            const avg = ms.length
              ? ms.reduce((sum, m) => sum + m.marks, 0) / ms.length
              : 0;
            return { name: s.name, cls: d.classes.find((c) => c.id === s.classId)?.name ?? "", avg };
          })
          .sort((a, b) => b.avg - a.avg)
          .slice(0, 6);
        return rows;
      })()
    : [];

  return (
    <div className="space-y-5">
      {/* greeting */}
      <div className="card overflow-hidden bg-gradient-to-l from-brand-700 via-brand-600 to-brand-500 p-5 text-white">
        <p className="text-sm opacity-90">স্বাগতম,</p>
        <p className="text-2xl font-bold">ডেমো অ্যাডমিন</p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          {["ড্যাশবোর্ড", "রিপোর্ট", "ভর্তি", "উপস্থিতি", "SMS"].map((x) => (
            <span key={x} className="rounded-full bg-white/20 px-3 py-1">
              {x}
            </span>
          ))}
        </div>
      </div>

      {/* stat cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon="🎓"
          label="মোট শিক্ষার্থী"
          value={toBn(activeStudents.length)}
          sub={`${toBn(d.students.length - activeStudents.length)} জন নিষ্ক্রিয়`}
        />
        <StatCard
          icon="✅"
          accent="emerald"
          label="আজকের উপস্থিতি"
          value={`${toBn(attendanceRate)}%`}
          sub={`${toBn(present)}/${toBn(todaysAttendance.length)} জন হাজির`}
        />
        <StatCard
          icon="৳"
          accent="amber"
          label="আজকের আয়"
          value={formatBnMoney(todayIncome)}
          sub="২৩ নভেম্বর ২০২৬"
        />
        <StatCard
          icon="💰"
          accent="sky"
          label="মোট আয়"
          value={formatBnMoney(totalIncome)}
          sub="চলতি বছর"
        />
      </div>

      {/* charts row */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Section title="শ্রেণিভিত্তিক আয়" className="lg:col-span-2">
          <BarChart data={classIncome} height={170} />
        </Section>
        <Section title="সাম্প্রতিক উপস্থিতি">
          <Donut
            centerValue={`${lastAtt.length ? Math.round((count("present") / lastAtt.length) * 100) : 0}%`}
            centerLabel="উপস্থিতি"
            segments={[
              { label: "হাজির", value: count("present"), color: "#10b981" },
              { label: "অনুপস্থিত", value: count("absent"), color: "#ef4444" },
              { label: "দেরি", value: count("late"), color: "#f59e0b" },
              { label: "ছুটি", value: count("leave"), color: "#3b82f6" },
            ]}
          />
        </Section>
      </div>

      {/* second charts row */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Section title="সাম্প্রতিক ভর্তি">
          <BarChart data={admissionsByMonth} height={140} />
        </Section>
        <Section title="সর্বশেষ ফলাফল শ্রেষ্ঠী" className="lg:col-span-2">
          {perf.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-400">কোনো ফলাফল নেই</p>
          ) : (
            <div className="space-y-2">
              {perf.map((p, i) => (
                <div
                  key={p.name}
                  className="flex items-center gap-3 rounded-lg border border-gray-100 px-3 py-2"
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                      i === 0
                        ? "bg-amber-100 text-amber-700"
                        : i === 1
                        ? "bg-gray-200 text-gray-600"
                        : i === 2
                        ? "bg-orange-100 text-orange-600"
                        : "bg-brand-50 text-brand-600"
                    }`}
                  >
                    {toBn(i + 1)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-800">{p.name}</p>
                    <p className="text-xs text-gray-400">{p.cls}</p>
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-bold text-emerald-600">{p.avg.toFixed(1)}%</p>
                    <div className="mt-1 h-1.5 w-20 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{ width: `${p.avg}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>

      {/* lists row */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Section
          title="সবচেয়ে বেশি বকেয়া"
          extra={
            <Link href="/accounts/fees" className="text-xs font-semibold text-brand-600 hover:underline">
              সব দেখুন →
            </Link>
          }
        >
          <div className="space-y-2">
            {dueList.map((s) => (
              <div
                key={s.id}
                className="flex items-center gap-3 rounded-lg border border-gray-100 px-3 py-2"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-600">
                  {s.name.slice(0, 1)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-800">{s.name}</p>
                  <p className="text-xs text-gray-400">
                    {d.classes.find((c) => c.id === s.classId)?.name} — শাখা {s.section}
                  </p>
                </div>
                <span className="text-sm font-bold text-red-500">
                  {formatBnMoney(s.due)}
                </span>
              </div>
            ))}
            {dueList.length === 0 && (
              <p className="py-6 text-center text-sm text-gray-400">কোনো বকেয়া নেই 🎉</p>
            )}
          </div>
        </Section>

        <Section
          title="সাম্প্রতিক কাজ"
          extra={<span className="text-xs text-gray-400">কার্যক্রম নথি</span>}
        >
          <div className="space-y-2">
            {d.activities.slice(0, 7).map((a) => (
              <div key={a.id} className="flex gap-3 border-b border-gray-50 pb-2 last:border-0">
                <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand-500" />
                <div className="min-w-0">
                  <p className="text-sm text-gray-700">{a.action}</p>
                  <p className="text-xs text-gray-400">
                    {a.at} • {a.user}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}
