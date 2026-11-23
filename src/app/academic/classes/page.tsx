import { getData } from "@/lib/store";
import { toBn } from "@/lib/format";
import Link from "next/link";
import { Badge } from "@/components/ui";

export const dynamic = "force-dynamic";

export default function ClassesPage() {
  const d = getData();

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-2 p-3">
        <input className="input max-w-xs flex-1" placeholder="শ্রেণি খুঁজুন…" />
        <button className="btn-primary">🔍 খুঁজুন</button>
        <div className="flex-1" />
        <button className="btn-primary">＋ নতুন শ্রেণি</button>
      </div>

      <p className="text-sm text-gray-500">শ্রেণি সমূহ — {toBn(d.classes.length)} টি</p>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {d.classes.map((c) => {
          const count = d.students.filter(
            (s) => s.classId === c.id && s.status === "active"
          ).length;
          const teacher = d.staff.find((s) => s.id === c.teacherId);
          return (
            <div key={c.id} className="card p-4 transition hover:shadow-md">
              <div className="flex items-start justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-lg font-bold text-brand-600">
                  {c.name.slice(0, 2)}
                </div>
                <div className="flex gap-1">
                  <button className="rounded p-1.5 hover:bg-gray-100" title="সম্পাদনা">✏️</button>
                  <button className="rounded p-1.5 text-red-500 hover:bg-red-50" title="মুছুন">🗑</button>
                </div>
              </div>
              <h3 className="mt-3 font-bold text-gray-900">{c.name}</h3>
              <p className="text-xs text-gray-400">{c.numericName}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {c.sections.map((s) => (
                  <Badge key={s} color="brand">শাখা {s}</Badge>
                ))}
              </div>
              <div className="mt-3 space-y-1 border-t border-gray-50 pt-3 text-xs text-gray-500">
                <p>🎓 শিক্ষার্থী: <b className="text-gray-800">{toBn(count)} জন</b></p>
                <p>৳ মাসিক ফি: <b className="text-gray-800">{toBn(c.monthlyFee)}</b></p>
                <p>👩‍🏫 শ্রেণি শিক্ষক: <b className="text-gray-800">{teacher?.name ?? "নির্ধারিত নয়"}</b></p>
              </div>
              <div className="mt-3 flex gap-2">
                <Link
                  href={`/students?classId=${c.id}`}
                  className="btn-ghost flex-1 justify-center !py-1.5 text-xs"
                >
                  তালিকা
                </Link>
                <Link
                  href="/academic/subjects"
                  className="btn-ghost flex-1 justify-center !py-1.5 text-xs"
                >
                  বিষয়
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
