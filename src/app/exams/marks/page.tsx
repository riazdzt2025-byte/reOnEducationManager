import Link from "next/link";
import { getData } from "@/lib/store";
import { toBn } from "@/lib/format";
import MarksClient from "@/components/exams/MarksClient";

export const dynamic = "force-dynamic";

export default async function MarksPage({ searchParams }: { searchParams: Promise<{ examId?: string }> }) {
  const d = getData();
  const sp = await searchParams;
  const exam = d.exams.find((e) => e.id === sp.examId) ?? d.exams[0];
  const cls = d.classes.find((c) => c.id === exam?.classId) ?? d.classes[0];
  const students = d.students.filter((s) => s.classId === cls?.id && s.status === "active");
  return <div className="space-y-4">
    <div className="flex flex-wrap gap-1 rounded-xl bg-white p-1 shadow-sm">{[["/exams","পরীক্ষা সমূহ"],["/exams/questions","প্রশ্ন ব্যাংক"],["/exams/marks","মার্ক এন্ট্রি"],["/exams/results","ফলাফল"]].map(([href,label])=><Link key={href} href={href} className={`rounded-lg px-4 py-2 text-sm font-semibold ${href==="/exams/marks"?"bg-brand-600 text-white":"text-gray-600 hover:bg-gray-100"}`}>{label}</Link>)}</div>
    <div className="card flex flex-wrap items-center gap-2 p-3"><select className="input max-w-xs" defaultValue={exam?.id}>{d.exams.map((e)=><option key={e.id} value={e.id}>{e.name} — {d.classes.find((c)=>c.id===e.classId)?.name}</option>)}</select><select className="input max-w-[180px]"><option>{cls?.name}</option></select><button className="btn-primary">খুঁজুন</button><div className="flex-1"/><button className="btn-ghost">📄 PDF</button><button className="btn-primary">সংরক্ষণ</button></div>
    {exam&&<MarksClient exam={exam} students={students} subjects={d.subjects} marks={d.marks.filter((m)=>m.examId===exam.id)}/>}
    <p className="text-xs text-gray-400">শিক্ষার্থী: {toBn(students.length)} জন • বিষয়: {toBn(d.subjects.length)} টি • সর্বোচ্চ পূর্ণমান: {toBn(Math.max(...d.subjects.map((s)=>s.fullMarks)))}</p>
  </div>;
}
