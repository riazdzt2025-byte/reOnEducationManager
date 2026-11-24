import Link from "next/link";
import { getData } from "@/lib/store";
import { toBn } from "@/lib/format";
import { Badge } from "@/components/ui";
import ManageRecordButton, { DeleteRecordButton } from "@/components/ManageRecordButton";

export const dynamic = "force-dynamic";

export default function QuestionsPage() {
  const d = getData();
  const typeName: Record<string, string> = { mcq: "বহুনির্বাচনী", short: "সংক্ষিপ্ত", essay: "রচনামূলক", truefalse: "সত্য/মিথ্যা" };
  const questionFields = [{ key: "classId", label: "শ্রেণি", type: "select" as const, required: true, options: d.classes.map(c => ({ value: c.id, label: c.name })) }, { key: "subjectId", label: "বিষয়", type: "select" as const, required: true, options: d.subjects.map(s => ({ value: s.id, label: s.name })) }, { key: "type", label: "ধরন", type: "select" as const, options: [{ value: "mcq", label: "বহুনির্বাচনী" }, { value: "short", label: "সংক্ষিপ্ত" }, { value: "essay", label: "রচনামূলক" }, { value: "truefalse", label: "সত্য/মিথ্যা" }] }, { key: "question", label: "প্রশ্ন", type: "textarea" as const, required: true }, { key: "options", label: "বিকল্প (| দিয়ে পৃথক করুন)" }, { key: "answer", label: "উত্তর" }, { key: "marks", label: "নম্বর", type: "number" as const }, { key: "chapter", label: "অধ্যায়" }];
  return <div className="space-y-4">
    <div className="flex flex-wrap gap-1 rounded-xl bg-white p-1 shadow-sm">{[["/exams","পরীক্ষা সমূহ"],["/exams/questions","প্রশ্ন ব্যাংক"],["/exams/marks","মার্ক এন্ট্রি"],["/exams/results","ফলাফল"]].map(([href,label])=><Link key={href} href={href} className={`rounded-lg px-4 py-2 text-sm font-semibold ${href==="/exams/questions"?"bg-brand-600 text-white":"text-gray-600 hover:bg-gray-100"}`}>{label}</Link>)}</div>
    <div className="card flex flex-wrap gap-2 p-3"><select className="input max-w-[180px]"><option>সব বিষয়</option>{d.subjects.map((s)=><option key={s.id}>{s.name}</option>)}</select><select className="input max-w-[180px]"><option>সব শ্রেণি</option>{d.classes.map((c)=><option key={c.id}>{c.name}</option>)}</select><select className="input max-w-[180px]"><option>সব ধরন</option><option>বহুনির্বাচনী</option><option>সংক্ষিপ্ত</option></select><button className="btn-primary">🔍 খুঁজুন</button><div className="flex-1"/><ManageRecordButton resource="questions" fields={questionFields} title="প্রশ্ন যোগ করুন" label="＋ প্রশ্ন যোগ করুন"/></div>
    <div className="grid gap-3 md:grid-cols-2">{d.questions.map((q,i)=><article key={q.id} className="card p-4"><div className="flex items-center justify-between"><div className="flex gap-2"><Badge color="brand">{typeName[q.type]}</Badge><Badge color="sky">{d.subjects.find((s)=>s.id===q.subjectId)?.name}</Badge></div><span className="text-xs text-gray-400">{toBn(q.marks)} নম্বর</span></div><p className="mt-3 font-semibold text-gray-900">{toBn(i+1)}. {q.question}</p>{q.options&&<div className="mt-2 grid grid-cols-2 gap-2">{q.options.map((o,j)=><div key={o} className="rounded-lg border border-gray-100 px-3 py-2 text-sm text-gray-600">{toBn(j+1)}. {o}</div>)}</div>}<div className="mt-3 flex justify-end gap-1"><ManageRecordButton resource="questions" id={q.id} fields={questionFields} title="প্রশ্ন সম্পাদনা" label="✏️" buttonClass="rounded p-1.5 hover:bg-gray-100" initial={{classId:q.classId,subjectId:q.subjectId,type:q.type,question:q.question,options:(q.options??[]).join("|"),answer:q.answer??"",marks:q.marks,chapter:q.chapter??""}}/><DeleteRecordButton resource="questions" id={q.id}/></div></article>)}</div>
  </div>;
}
