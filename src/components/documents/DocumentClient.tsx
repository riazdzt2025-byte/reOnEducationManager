"use client";
import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import type { ClassRoom, SchoolSettings, Student } from "@/lib/types";
import { toBn } from "@/lib/format";
import { Section } from "@/components/ui";

const CREDIT = "Software Developed & Maintained by Habibur Rahman Riaz";
const COLORS = ["#0f766e", "#1d4ed8", "#7c3aed", "#be123c", "#b45309", "#111827"];
const TYPES = ["আইডি কার্ড", "ল্যানিয়ার্ড", "ভর্তিপত্র", "সনদপত্র"];
export default function DocumentClient({ students, classes, school }: { students: Student[]; classes: ClassRoom[]; school: SchoolSettings }) {
  const [tab, setTab] = useState("আইডি কার্ড");
  const [color, setColor] = useState(COLORS[0]);
  const [template, setTemplate] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const visibleStudents = useMemo(() => students.filter(s => `${s.name} ${s.nameBn ?? ""} ${s.admissionNo} ${s.fatherName}`.toLowerCase().includes(query.toLowerCase())), [students, query]);
  const chosen = students.filter(s => selected.includes(s.id));
  const className = (student: Student) => classes.find(c => c.id === student.classId)?.name ?? "—";
  function printDocuments() { if (chosen.length) window.print(); }
  return <>
    <div className="space-y-4 print:hidden">
      <div className="flex flex-wrap gap-1 rounded-xl bg-white p-1 shadow-sm">{TYPES.map(t => <button key={t} onClick={() => setTab(t)} className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === t ? "bg-brand-600 text-white" : "text-gray-600"}`}>{t}</button>)}</div>
      <Section title={`${tab} ডিজাইন নির্বাচন`} extra={<span className="text-xs text-gray-400">রঙ নির্বাচন করুন</span>}>
        <div className="mb-4 flex gap-2">{COLORS.map(c => <button key={c} aria-label={`রং ${c}`} onClick={() => setColor(c)} className={`h-7 w-7 rounded-full border-2 ${color === c ? "border-gray-900" : "border-white"}`} style={{ backgroundColor: c }} />)}</div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 12 }, (_, index) => <button key={index} onClick={() => setTemplate(index + 1)} className={`rounded-xl border bg-white p-3 text-right shadow-sm ${template === index + 1 ? "border-brand-500 ring-2 ring-brand-500" : "border-gray-100"}`}><div className="flex h-36 flex-col justify-between rounded-lg p-3 text-white" style={{ background: `linear-gradient(140deg,${color},${color}bb)` }}><div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">🏫</span><div><p className="text-[10px] font-bold">{school.nameBn || school.name}</p><p className="text-[8px]">{tab.toUpperCase()}</p></div></div><div className="flex items-end justify-between"><div className="h-10 w-10 rounded bg-white/20"/><div className="text-right"><p className="text-xs font-bold">নমুনা শিক্ষার্থী</p><p className="text-[9px]">শ্রেণি · রোল</p></div></div></div><p className="mt-2 text-center text-xs font-semibold text-gray-600">{tab} ডিজাইন {toBn(index + 1)}{template === index + 1 ? " · নির্বাচিত" : ""}</p></button>)}</div>
      </Section>
      <Section title="শিক্ষার্থী নির্বাচন"><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><input className="input max-w-xs" placeholder="নাম বা ভর্তি নম্বর খুঁজুন" value={query} onChange={e => setQuery(e.target.value)}/><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={visibleStudents.length > 0 && visibleStudents.every(s => selected.includes(s.id))} onChange={e => setSelected(e.target.checked ? [...new Set([...selected, ...visibleStudents.map(s => s.id)])] : selected.filter(id => !visibleStudents.some(s => s.id === id)))} className="accent-brand-600"/>দেখানো সব নির্বাচন ({toBn(visibleStudents.length)})</label></div><div className="grid max-h-80 gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">{visibleStudents.map(s => <label key={s.id} className="flex items-center gap-2 rounded-lg border border-gray-100 p-2 text-sm"><input type="checkbox" checked={selected.includes(s.id)} onChange={e => setSelected(p => e.target.checked ? [...p, s.id] : p.filter(x => x !== s.id))} className="accent-brand-600"/><span className="flex-1">{s.name}</span><span className="text-xs text-gray-400">{s.admissionNo}</span></label>)}</div><div className="mt-4 flex justify-end"><button className="btn-primary" disabled={!chosen.length} onClick={printDocuments}>🖨 {tab} প্রিন্ট / PDF ({toBn(chosen.length)})</button></div></Section>
    </div>
    <div className="document-print hidden print:block">
      {chosen.map(student => <article key={student.id} className={`document-print-item ${tab === "ভর্তিপত্র" || tab === "সনদপত্র" ? "document-page" : "document-card"}`} style={{ "--doc-color": color } as CSSProperties}>
        {(tab === "আইডি কার্ড" || tab === "ল্যানিয়ার্ড") ? <div className="id-print-card"><header className="id-print-header"><b>{school.nameBn || school.name}</b><span>{tab} · {student.admissionNo}</span></header><div className="id-print-body"><div className="id-print-photo">{student.photoUrl ? <img src={student.photoUrl} alt="শিক্ষার্থীর ছবি"/> : <span>{student.name.slice(0, 1)}</span>}</div><div><h2>{student.nameBn || student.name}</h2><p>{className(student)} · শাখা {student.section} · রোল {student.roll}</p><p>অভিভাবক: {student.guardianName || student.fatherName}</p><p>ফোন: {student.guardianPhone || student.fatherPhone || "—"}</p></div></div><footer>{school.address} · {school.phone}</footer><small className="doc-credit">{CREDIT}</small></div>
          : tab === "ভর্তিপত্র" ? <div className="document-letter"><h1>{school.nameBn || school.name}</h1><p>{school.address} · {school.phone}</p><hr/><h2>শিক্ষার্থী ভর্তি ফরম</h2><div className="document-data"><p>ভর্তি নম্বর: <b>{student.admissionNo}</b></p><p>শিক্ষার্থীর নাম: <b>{student.nameBn || student.name}</b></p><p>শ্রেণি ও শাখা: <b>{className(student)} · {student.section}</b></p><p>রোল: <b>{student.roll}</b></p><p>জন্ম তারিখ: <b>{student.dob || "—"}</b></p><p>পিতার নাম: <b>{student.fatherName}</b></p><p>মাতার নাম: <b>{student.motherName || "—"}</b></p><p>অভিভাবকের ফোন: <b>{student.guardianPhone || student.fatherPhone || "—"}</b></p><p>ঠিকানা: <b>{student.address || "—"}</b></p><p>ভর্তির তারিখ: <b>{student.admissionDate}</b></p></div><p className="doc-signatures">অভিভাবকের স্বাক্ষর ____________________ <span>প্রধান শিক্ষকের স্বাক্ষর ____________________</span></p><small className="doc-credit">{CREDIT}</small></div>
          : <div className="document-certificate"><p>{school.nameBn || school.name}</p><h1>প্রশংসাপত্র</h1><p>এই মর্মে প্রত্যয়ন করা যাচ্ছে যে</p><h2>{student.nameBn || student.name}</h2><p>পিতা/অভিভাবক: {student.guardianName || student.fatherName}</p><p>শ্রেণি: {className(student)} · রোল: {student.roll}</p><p>তিনি আমাদের প্রতিষ্ঠানের একজন শিক্ষার্থী। তার সর্বাঙ্গীণ মঙ্গল কামনা করি।</p><div className="certificate-signatures"><span>তারিখ: __________________</span><span>প্রধান শিক্ষকের স্বাক্ষর</span></div><small className="doc-credit">{CREDIT}</small></div>}
      </article>)}
    </div>
  </>;
}
