"use client";

import { useMemo, useState } from "react";
import { BarChart, Section } from "@/components/ui";
import { formatBnMoney, toBn } from "@/lib/format";
import type { AttendanceRecord, ClassRoom, Exam, FeePayment, Income, MarkEntry, Staff, Student } from "@/lib/types";

export default function ReportsClient({students,classes,attendance,payments,income,expenses,staff,exams,marks}:{students:Student[];classes:ClassRoom[];attendance:AttendanceRecord[];payments:FeePayment[];income:Income[];expenses:{date:string;category:string;amount:number}[];staff:Staff[];exams:Exam[];marks:MarkEntry[]}) {
 const [from,setFrom]=useState("2026-11-01");const [to,setTo]=useState("2026-11-23");const [classId,setClassId]=useState("");
 const reportCards=[
  {icon:"🎓",title:"শিক্ষার্থী তালিকা",desc:"শ্রেণি, শাখা ও অবস্থা অনুযায়ী শিক্ষার্থী তথ্য",kind:"students"},
  {icon:"🗓",title:"উপস্থিতি রিপোর্ট",desc:"দৈনিক ও মাসিক হাজিরা সারাংশ",kind:"attendance"},
  {icon:"৳",title:"ফি আদায় ও বকেয়া",desc:"ফি আদায়, রসিদ ও বকেয়া বিবরণ",kind:"fees"},
  {icon:"👩‍🏫",title:"কর্মী ও বেতন",desc:"কর্মী তালিকা, বেতন ও ভাতা বিবরণী",kind:"staff"},
  {icon:"📝",title:"পরীক্ষার ফলাফল",desc:"মেধাক্রম, বিষয়ভিত্তিক নম্বর ও গ্রেড",kind:"results"},
  {icon:"📈",title:"আয়-ব্যয় বিবরণী",desc:"তারিখ ও ক্যাটাগরি ভিত্তিক আর্থিক রিপোর্ট",kind:"accounts"},
 ];
 const monthSummary=useMemo(()=>{
  const inRange=(d:string)=>d>=from&&d<=to;
  const inc=income.filter(x=>inRange(x.date)).reduce((s,x)=>s+x.amount,0);
  const exp=expenses.filter(x=>inRange(x.date)).reduce((s,x)=>s+x.amount,0);
  const att=attendance.filter(x=>inRange(x.date));
  return {inc,exp,att};
 },[from,to,income,expenses,attendance]);
 function exportCsv(kind:string){
  let header:string[]=[];let rows:string[][]=[];
  const scoped=students.filter(s=>(!classId||s.classId===classId)&&s.status==="active");
  if(kind==="students"){header=["Admission No","Name","Class","Section","Roll","Father","Phone","Fee"];rows=scoped.map(s=>[s.admissionNo,s.name,classes.find(c=>c.id===s.classId)?.name??"",s.section,s.roll,s.fatherName,s.fatherPhone??"",String(s.monthlyFee)]);}
  if(kind==="attendance"){header=["Date","Name","Class","Status"];rows=attendance.filter(a=>(!classId||a.classId===classId)&&a.date>=from&&a.date<=to).map(a=>[a.date,students.find(s=>s.id===a.studentId)?.name??"",classes.find(c=>c.id===a.classId)?.name??"",a.status]);}
  if(kind==="fees"){header=["Receipt","Date","Student","Month","Amount","Method"];rows=payments.filter(p=>p.date>=from&&p.date<=to).map(p=>[p.receiptNo,p.date,students.find(s=>s.id===p.studentId)?.name??"",p.month??"",String(p.amount),p.method]);}
  if(kind==="staff"){header=["ID","Name","Designation","Department","Phone","Salary"];rows=staff.map(s=>[s.employeeId,s.name,s.designation,s.department??"",s.phone,String(s.salary)]);}
  if(kind==="results"){header=["Exam","Student","Subject","Marks"];rows=marks.map(m=>[exams.find(e=>e.id===m.examId)?.name??"",students.find(s=>s.id===m.studentId)?.name??"",m.subjectId,String(m.marks)]);}
  if(kind==="accounts"){header=["Type","Date","Category","Amount"];rows=[...income.map(x=>["Income",x.date,x.category,String(x.amount)]),...expenses.map(x=>["Expense",x.date,x.category,String(x.amount)])].filter(x=>x[1]>=from&&x[1]<=to);}
  const csv=[header,...rows].map(row=>row.map(cell=>`"${cell.replaceAll('"','""')}"`).join(",")).join("\n");
  const blob=new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8;"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`report-${kind}-${from}.csv`;a.click();URL.revokeObjectURL(url);
 }
 function printReport(){window.print();}
 const clsList=classes;
 return <div className="space-y-4">
  <div className="card flex flex-wrap items-end gap-2 p-3"><div><label className="label">শুরুর তারিখ</label><input type="date" className="input" value={from} onChange={e=>setFrom(e.target.value)}/></div><div><label className="label">শেষ তারিখ</label><input type="date" className="input" value={to} onChange={e=>setTo(e.target.value)}/></div><div><label className="label">শ্রেণি</label><select className="input" value={classId} onChange={e=>setClassId(e.target.value)}><option value="">সব শ্রেণি</option>{clsList.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div><button className="btn-primary">দেখুন</button></div>
  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><div className="card p-4"><p className="text-xs text-gray-500">মোট শিক্ষার্থী</p><p className="mt-1 text-xl font-bold">{toBn(students.filter(s=>s.status==="active"&&(!classId||s.classId===classId)).length)}</p></div><div className="card p-4"><p className="text-xs text-gray-500">উপস্থিতি রেকর্ড</p><p className="mt-1 text-xl font-bold">{toBn(monthSummary.att.length)}</p></div><div className="card p-4"><p className="text-xs text-gray-500">মোট আয়</p><p className="mt-1 text-xl font-bold text-emerald-600">{formatBnMoney(monthSummary.inc)}</p></div><div className="card p-4"><p className="text-xs text-gray-500">মোট ব্যয়</p><p className="mt-1 text-xl font-bold text-red-500">{formatBnMoney(monthSummary.exp)}</p></div></div>
  <Section title="রিপোর্ট ও PDF">
   <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{reportCards.map(r=><article key={r.kind} className="rounded-xl border border-gray-100 p-4 hover:border-brand-200 hover:shadow-sm"><div className="flex items-start justify-between"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-xl">{r.icon}</div><button onClick={()=>exportCsv(r.kind)} className="btn-primary !py-1.5 text-xs">⬇ CSV</button></div><h3 className="mt-3 font-bold text-gray-900">{r.title}</h3><p className="mt-1 text-xs text-gray-500">{r.desc}</p><div className="mt-3 flex gap-2"><button className="btn-ghost flex-1 justify-center !py-1.5 text-xs" onClick={()=>exportCsv(r.kind)}>📊 Excel</button><button className="btn-ghost flex-1 justify-center !py-1.5 text-xs" onClick={printReport}>📄 PDF / Print</button></div></article>)}</div>
  </Section>
  <Section title="মাসিক আয়-ব্যয় চিত্র"><BarChart data={[{label:"আয়",value:monthSummary.inc},{label:"ব্যয়",value:monthSummary.exp},{label:"ব্যালেন্স",value:monthSummary.inc-monthSummary.exp}]} height={140}/></Section>
 </div>;
}
