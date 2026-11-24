"use client";
import { useMemo, useState } from "react";
import ManageRecordButton, { DeleteRecordButton } from "@/components/ManageRecordButton";
import type { ClassRoom, RoutineSlot, Staff, Subject } from "@/lib/types";
import { toBn } from "@/lib/format";
const DAYS = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার"];
export default function RoutineClient({ classes, subjects, staff, routine }: { classes: ClassRoom[]; subjects: Subject[]; staff: Staff[]; routine: RoutineSlot[] }) {
  const [classId, setClassId] = useState(classes[2]?.id ?? classes[0]?.id ?? "");
  const selectedClass = classes.find(c => c.id === classId);
  const [section, setSection] = useState(selectedClass?.sections[0] ?? "ক");
  const slots = useMemo(() => routine.filter(r => r.classId === classId && r.section === section), [routine, classId, section]);
  const fields = [
    { key: "classId", label: "শ্রেণি", type: "select" as const, required: true, options: classes.map(c => ({ value: c.id, label: c.name })) },
    { key: "section", label: "শাখা", type: "select" as const, required: true, options: [...new Set(classes.flatMap(c => c.sections))].map(s => ({ value: s, label: s })) },
    { key: "day", label: "দিন", type: "select" as const, required: true, options: DAYS.map((name, index) => ({ value: String(index), label: name })) },
    { key: "period", label: "পিরিয়ড", type: "select" as const, required: true, options: Array.from({ length: 7 }, (_, index) => ({ value: String(index + 1), label: `পিরিয়ড ${toBn(index + 1)}` })) },
    { key: "subjectId", label: "বিষয়", type: "select" as const, required: true, options: subjects.map(s => ({ value: s.id, label: s.name })) },
    { key: "teacherId", label: "শিক্ষক", type: "select" as const, required: true, options: staff.filter(s => s.role === "teacher" && s.status === "active").map(s => ({ value: s.id, label: s.name })) },
    { key: "room", label: "কক্ষ" },
  ];
  return <div className="space-y-4"><div className="card flex flex-wrap items-end gap-2 p-3"><div><label className="label">শ্রেণি</label><select className="input" value={classId} onChange={e => { const next = classes.find(c => c.id === e.target.value); setClassId(e.target.value); setSection(next?.sections[0] ?? "ক"); }}>{classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div><div><label className="label">শাখা</label><select className="input" value={section} onChange={e => setSection(e.target.value)}>{(selectedClass?.sections ?? ["ক"]).map(s => <option key={s}>{s}</option>)}</select></div><div className="flex-1"/><ManageRecordButton resource="routine" fields={fields} title="রুটিনে ক্লাস যোগ" label="＋ রুটিন তৈরি" initial={{ classId, section, day: "0", period: "1" }}/></div>
    <div className="card overflow-x-auto"><table className="w-full min-w-[850px] text-center"><thead className="bg-gray-50"><tr><th className="th">দিন</th>{Array.from({ length: 7 }, (_, i) => <th className="th" key={i}>পিরিয়ড {toBn(i + 1)}<span className="block text-[10px] font-normal">{toBn(8 + i)}:০০–{toBn(9 + i)}:০০</span></th>)}</tr></thead><tbody className="divide-y">{DAYS.map((day, dayIndex) => <tr key={day}><th className="td bg-gray-50 font-semibold">{day}</th>{Array.from({ length: 7 }, (_, periodIndex) => { const slot = slots.find(x => x.day === dayIndex && x.period === periodIndex + 1); const subject = subjects.find(s => s.id === slot?.subjectId); const teacher = staff.find(s => s.id === slot?.teacherId); return <td key={periodIndex} className="p-1">{slot ? <div className="rounded-lg border border-brand-100 bg-brand-50 p-2"><p className="text-xs font-bold text-brand-700">{subject?.name ?? "—"}</p><p className="mt-1 text-[10px] text-gray-500">{teacher?.name}</p><div className="mt-1 flex items-center justify-center gap-1"><span className="text-xs text-gray-500">{slot.room}</span><DeleteRecordButton resource="routine" id={slot.id}/></div></div> : <div className="rounded-lg border border-dashed border-gray-100 p-3 text-xs text-gray-300">—</div>}</td>; })}</tr>)}</tbody></table></div><p className="text-xs text-gray-500">এই শ্রেণি ও শাখার রুটিনে {toBn(slots.length)}টি পিরিয়ড নির্ধারিত।</p></div>;
}
