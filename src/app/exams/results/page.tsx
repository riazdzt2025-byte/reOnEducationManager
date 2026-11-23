import Link from "next/link";
import { getData } from "@/lib/store";
import { toBn } from "@/lib/format";
import { Badge, Section, StatCard } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function ResultsPage({ searchParams }: { searchParams: Promise<{ examId?: string }> }) {
  const d=getData();const sp=await searchParams;const exam=d.exams.find((e)=>e.id===sp.examId&&e.status==="completed")??d.exams.find((e)=>e.status==="completed");
  const cls=d.classes.find((c)=>c.id===exam?.classId);const students=d.students.filter((s)=>s.classId===exam?.classId&&s.status==="active");
  const rows=students.map((s)=>{const ms=d.marks.filter((m)=>m.examId===exam?.id&&m.studentId===s.id);const total=ms.reduce((n,m)=>n+m.marks,0);const max=ms.reduce((n,m)=>n+(d.subjects.find((x)=>x.id===m.subjectId)?.fullMarks??100),0);const fail=ms.some((m)=>m.marks<(d.subjects.find((x)=>x.id===m.subjectId)?.passMarks??33));return {s,total,max,percent:max?total/max*100:0,fail};}).sort((a,b)=>b.total-a.total);
  const passed=rows.filter((r)=>!r.fail).length;const avg=rows.length?Math.round(rows.reduce((n,r)=>n+r.percent,0)/rows.length):0;
  return <div className="space-y-4">
    <div className="flex flex-wrap gap-1 rounded-xl bg-white p-1 shadow-sm">{[["/exams","পরীক্ষা সমূহ"],["/exams/questions","প্রশ্ন ব্যাংক"],["/exams/marks","মার্ক এন্ট্রি"],["/exams/results","ফলাফল"]].map(([href,label])=><Link key={href} href={href} className={`rounded-lg px-4 py-2 text-sm font-semibold ${href==="/exams/results"?"bg-brand-600 text-white":"text-gray-600 hover:bg-gray-100"}`}>{label}</Link>)}</div>
    <div className="card flex flex-wrap gap-2 p-3"><select className="input max-w-sm" defaultValue={exam?.id}>{d.exams.filter((e)=>e.status==="completed").map((e)=><option key={e.id} value={e.id}>{e.name} — {d.classes.find((c)=>c.id===e.classId)?.name}</option>)}</select><button className="btn-primary">খুঁজুন</button><div className="flex-1"/><button className="btn-ghost" type="button">📄 PDF</button></div>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><StatCard icon="🎓" label="মোট শিক্ষার্থী" value={toBn(rows.length)}/><StatCard icon="✅" accent="emerald" label="উত্তীর্ণ" value={toBn(passed)}/><StatCard icon="📊" accent="sky" label="পাসের হার" value={`${toBn(rows.length?Math.round(passed/rows.length*100):0)}%`}/><StatCard icon="⭐" accent="amber" label="গড় নম্বর" value={`${toBn(avg)}%`}/></div>
    <Section title={`${exam?.name??"ফলাফল"} — ${cls?.name??""}`} extra={<Badge color="green">ফলাফল প্রকাশিত</Badge>}>
      <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-right"><thead className="bg-gray-50"><tr><th className="th">মেধা স্থান</th><th className="th">রোল</th><th className="th">শিক্ষার্থী</th><th className="th">মোট নম্বর</th><th className="th">শতকরা</th><th className="th">গ্রেড</th><th className="th">ফলাফল</th></tr></thead><tbody className="divide-y divide-gray-50">{rows.map((r,i)=><tr key={r.s.id} className="hover:bg-gray-50"><td className="td font-bold text-brand-600">{toBn(i+1)}</td><td className="td">{r.s.roll}</td><td className="td font-semibold">{r.s.name}</td><td className="td">{toBn(r.total)} / {toBn(r.max)}</td><td className="td">{toBn(r.percent.toFixed(1))}%</td><td className="td font-bold">{r.fail?"F":r.percent>=80?"A+":r.percent>=70?"A":r.percent>=60?"A-":r.percent>=50?"B":r.percent>=40?"C":"D"}</td><td className="td"><Badge color={r.fail?"red":"green"}>{r.fail?"অনুত্তীর্ণ":"উত্তীর্ণ"}</Badge></td></tr>)}</tbody></table></div>
    </Section>
  </div>;
}
