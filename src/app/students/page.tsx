import Link from "next/link";
import { getData } from "@/lib/store";
import { formatBnDate, formatBnMoney, toBn } from "@/lib/format";
import StudentsClient from "@/components/students/StudentsClient";

export const dynamic = "force-dynamic";

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; classId?: string }>;
}) {
  const d = getData();
  const sp = await searchParams;
  const status = sp.status ?? "all";
  const q = (sp.q ?? "").toLowerCase();
  const classId = sp.classId ?? "";

  let list = d.students;
  if (status === "active") list = list.filter((s) => s.status === "active");
  if (status === "inactive") list = list.filter((s) => s.status === "inactive");
  if (classId) list = list.filter((s) => s.classId === classId);
  if (q)
    list = list.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.admissionNo.toLowerCase().includes(q) ||
        s.fatherName.toLowerCase().includes(q)
    );

  const active = d.students.filter((s) => s.status === "active").length;
  const paidIds = new Set(
    d.feePayments.filter((p) => p.month === "2026-11").map((p) => p.studentId)
  );
  const dues = d.students.filter(
    (s) => s.status === "active" && !paidIds.has(s.id)
  ).length;

  return (
    <div className="space-y-4">
      {/* stat cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { icon: "🎓", label: "মোট শিক্ষার্থী", value: d.students.length, color: "bg-brand-50 text-brand-600" },
          { icon: "✅", label: "বর্তমান", value: active, color: "bg-emerald-50 text-emerald-600" },
          { icon: "👤", label: "অভিভাবক", value: d.students.length, color: "bg-sky-50 text-sky-600" },
          { icon: "⚠️", label: "বকেয়া", value: dues, color: "bg-red-50 text-red-600" },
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

      {/* toolbar */}
      <div className="card flex flex-wrap items-center gap-2 p-3">
        <form className="flex flex-1 flex-wrap gap-2" method="get">
          <input
            name="q"
            defaultValue={sp.q ?? ""}
            placeholder="নাম, ভর্তি নং, পিতার নাম…"
            className="input max-w-xs flex-1"
          />
          <select name="classId" defaultValue={classId} className="input max-w-[180px]">
            <option value="">সব শ্রেণি</option>
            {d.classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select name="status" defaultValue={status} className="input max-w-[160px]">
            <option value="all">সব অবস্থা</option>
            <option value="active">বর্তমান</option>
            <option value="inactive">প্রাক্তন</option>
          </select>
          <button className="btn-primary">🔍 খুঁজুন</button>
          {status !== "all" || classId || q ? (
            <Link href="/students" className="btn-ghost">
              ✕ মুছুন
            </Link>
          ) : null}
        </form>
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost" title="Excel">
            ⬇ Excel
          </button>
          <button className="btn-ghost" title="PDF">
            📄 PDF
          </button>
          <Link href="/students/admission" className="btn-primary">
            ＋ নতুন ভর্তি
          </Link>
        </div>
      </div>

      <p className="text-sm text-gray-500">
        শিক্ষার্থী — {toBn(list.length)} জন
      </p>

      <StudentsClient
        students={list}
        classes={d.classes}
        feePayments={d.feePayments}
      />

      <p className="text-xs text-gray-400">
        সর্বশেষ হালনাগাদ: {formatBnDate("2026-11-23")} • মোট মাসিক আয়ের সম্ভাবনা{" "}
        {formatBnMoney(
          d.students
            .filter((s) => s.status === "active")
            .reduce((sum, s) => sum + s.monthlyFee, 0)
        )}
      </p>
    </div>
  );
}
