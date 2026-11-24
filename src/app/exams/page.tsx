import Link from "next/link";
import { getData } from "@/lib/store";
import { formatBnDate, toBn } from "@/lib/format";
import { Badge } from "@/components/ui";
import ManageRecordButton from "@/components/ManageRecordButton";

export const dynamic = "force-dynamic";

export default function ExamsPage() {
  const d = getData();
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1 rounded-xl bg-white p-1 shadow-sm">
        <Link className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white" href="/exams">পরীক্ষা সমূহ</Link>
        <Link className="rounded-lg px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100" href="/exams/questions">প্রশ্ন ব্যাংক</Link>
        <Link className="rounded-lg px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100" href="/exams/marks">মার্ক এন্ট্রি</Link>
        <Link className="rounded-lg px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100" href="/exams/results">ফলাফল</Link>
      </div>
      <div className="card flex flex-wrap items-center gap-2 p-3">
        <input className="input max-w-xs flex-1" placeholder="পরীক্ষার নাম খুঁজুন…" />
        <select className="input max-w-[180px]"><option>সব শ্রেণি</option>{d.classes.map((c) => <option key={c.id}>{c.name}</option>)}</select>
        <button className="btn-primary">🔍 খুঁজুন</button><div className="flex-1" />
        <ManageRecordButton resource="exams" fields={[{ key: "name", label: "পরীক্ষার নাম", required: true }, { key: "classId", label: "শ্রেণি", type: "select", required: true, options: d.classes.map((c) => ({ value: c.id, label: c.name })) }, { key: "startDate", label: "শুরুর তারিখ", type: "date" }, { key: "endDate", label: "শেষ তারিখ", type: "date" }, { key: "status", label: "অবস্থা", type: "select", options: [{ value: "draft", label: "খসড়া" }, { value: "ongoing", label: "চলমান" }, { value: "completed", label: "সম্পন্ন" }] }]} title="নতুন পরীক্ষা" label="＋ নতুন পরীক্ষা" />
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {d.exams.map((e) => {
          const cls = d.classes.find((c) => c.id === e.classId);
          const marksCount = d.marks.filter((m) => m.examId === e.id).length;
          const label = e.status === "completed" ? "সম্পন্ন" : e.status === "ongoing" ? "চলমান" : "খসড়া";
          return <article key={e.id} className="card p-4">
            <div className="flex items-start justify-between"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-lg text-brand-600">📝</div><Badge color={e.status === "completed" ? "green" : e.status === "ongoing" ? "amber" : "gray"}>{label}</Badge></div>
            <h3 className="mt-3 font-bold text-gray-900">{e.name}</h3>
            <p className="text-sm text-gray-500">{cls?.name} · {toBn(d.subjects.length)} বিষয়</p>
            <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-gray-50 p-3 text-xs"><div><p className="text-gray-400">শুরু</p><p className="font-semibold text-gray-800">{formatBnDate(e.startDate)}</p></div><div><p className="text-gray-400">শেষ</p><p className="font-semibold text-gray-800">{formatBnDate(e.endDate)}</p></div></div>
            <p className="mt-2 text-xs text-gray-500">মার্ক এন্ট্রি: {toBn(marksCount)} টি</p>
            <div className="mt-3 flex flex-wrap gap-2"><Link className="btn-primary flex-1 justify-center !py-1.5 text-xs" href={`/exams/marks?examId=${e.id}`}>✏️ মার্ক এন্ট্রি</Link><Link className="btn-ghost flex-1 justify-center !py-1.5 text-xs" href={`/exams/results?examId=${e.id}`}>📊 ফলাফল</Link></div>
          </article>;
        })}
      </div>
    </div>
  );
}
