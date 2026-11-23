import { getData } from "@/lib/store";
import { toBn } from "@/lib/format";
import AttendanceClient from "@/components/attendance/AttendanceClient";

export const dynamic = "force-dynamic";

export default async function AttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; classId?: string; section?: string }>;
}) {
  const d = getData();
  const sp = await searchParams;
  const dates = [...new Set(d.attendance.map((a) => a.date))].sort().reverse();
  const date = sp.date ?? dates[0] ?? "2026-11-23";
  const classId = sp.classId ?? d.classes[0]?.id ?? "";
  const sections = d.classes.find((c) => c.id === classId)?.sections ?? ["ক"];
  const section = sp.section ?? sections[0];

  const rows = d.attendance.filter(
    (a) => a.date === date && a.classId === classId && a.section === section
  );
  const students = d.students.filter(
    (s) =>
      s.classId === classId &&
      s.section === section &&
      s.status === "active"
  );

  const count = (st: string) => rows.filter((a) => a.status === st).length;

  return (
    <div className="space-y-4">
      {/* stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {[
          { icon: "👤", label: "মোট", value: students.length, color: "bg-gray-50 text-gray-600" },
          { icon: "✅", label: "হাজির", value: count("present"), color: "bg-emerald-50 text-emerald-600" },
          { icon: "🌙", label: "দেরি", value: count("late"), color: "bg-amber-50 text-amber-600" },
          { icon: "🌴", label: "ছুটি", value: count("leave"), color: "bg-sky-50 text-sky-600" },
          { icon: "❌", label: "অনুপস্থিত", value: count("absent"), color: "bg-red-50 text-red-600" },
        ].map((s) => (
          <div key={s.label} className="card flex items-center gap-3 p-4">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg text-lg ${s.color}`}>
              {s.icon}
            </div>
            <div>
              <p className="text-xs text-gray-500">{s.label}</p>
              <p className="text-lg font-bold text-gray-900">{toBn(s.value)}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card flex flex-wrap items-end gap-2 p-3">
        <form className="flex flex-1 flex-wrap items-end gap-2" method="get">
          <div>
            <label className="label !mb-1">তারিখ</label>
            <input type="date" name="date" defaultValue={date} className="input" />
          </div>
          <div>
            <label className="label !mb-1">শ্রেণি</label>
            <select name="classId" defaultValue={classId} className="input">
              {d.classes.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label !mb-1">শাখা</label>
            <select name="section" defaultValue={section} className="input">
              {sections.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <button className="btn-primary">দেখুন</button>
        </form>
        <div className="flex gap-2">
          <button className="btn-ghost">⬇ Excel</button>
          <button className="btn-ghost">📄 PDF</button>
        </div>
      </div>

      <AttendanceClient
        date={date}
        students={students}
        rows={rows}
        classId={classId}
        section={section}
      />

      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        📍 <b>জিওফেন্স শর্ত:</b> সীমানা ছাড়ার ক্ষেত্রে শিক্ষার্থী নিজে চেক-ইন করতে পারবেন
        না। অনুপস্থিতদের অভিভাবকদের SMS পাঠানো যাবে —{" "}
        <a href="/sms" className="font-semibold underline">SMS মডিউলে যান →</a>
      </div>
    </div>
  );
}
