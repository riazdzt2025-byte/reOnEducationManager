"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Exam, MarkEntry, Student, Subject } from "@/lib/types";
import { toBn } from "@/lib/format";

export default function MarksClient({ exam, students, subjects, marks }: { exam: Exam; students: Student[]; subjects: Subject[]; marks: MarkEntry[] }) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, number>>(() => Object.fromEntries(marks.map((m)=>[`${m.studentId}:${m.subjectId}`,m.marks])));
  const [saved,setSaved]=useState(false);
  const [busy,setBusy]=useState(false);
  const [subjectId,setSubjectId]=useState(subjects[0]?.id??"");
  const [query,setQuery]=useState("");
  const filtered=useMemo(()=>students.filter((s)=>s.name.toLowerCase().includes(query.toLowerCase())||s.roll.includes(query)),[students,query]);
  function update(st:string,sub:string,v:number){setValues((p)=>({...p,[`${st}:${sub}`]:v}));setSaved(false);}
  async function save(){setBusy(true);await fetch("/api/marks",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({examId:exam.id,values})});setBusy(false);setSaved(true);router.refresh();}
  return <div className="card overflow-hidden">
    <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 p-3"><input className="input max-w-xs flex-1" placeholder="শিক্ষার্থী/রোল খুঁজুন" value={query} onChange={(e)=>setQuery(e.target.value)}/><select className="input max-w-[220px]" value={subjectId} onChange={(e)=>setSubjectId(e.target.value)}>{subjects.map((s)=><option key={s.id} value={s.id}>{s.name}</option>)}</select><div className="flex-1"/><button className="btn-primary" disabled={busy} onClick={save}>{busy?"সংরক্ষণ…":saved?"✓ সংরক্ষিত":"সংরক্ষণ"}</button></div>
    <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-right"><thead className="bg-gray-50"><tr><th className="th">রোল</th><th className="th">নাম</th><th className="th">পূর্ণমান</th><th className="th">প্রাপ্ত নম্বর</th><th className="th">গ্রেড</th></tr></thead><tbody className="divide-y divide-gray-50">{filtered.map((s)=>{const sub=subjects.find((x)=>x.id===subjectId);const key=`${s.id}:${subjectId}`;const score=values[key]??0;return <tr key={s.id}><td className="td">{s.roll}</td><td className="td font-semibold">{s.name}</td><td className="td">{toBn(sub?.fullMarks??100)}</td><td className="td"><input type="number" min={0} max={sub?.fullMarks??100} className="input max-w-28" value={score} onChange={(e)=>update(s.id,subjectId,Number(e.target.value))}/></td><td className="td font-semibold text-brand-600">{score>=80?"A+":score>=70?"A":score>=60?"A-":score>=50?"B":score>=40?"C":score>=33?"D":"F"}</td></tr>})}</tbody></table></div>
  </div>;
}
