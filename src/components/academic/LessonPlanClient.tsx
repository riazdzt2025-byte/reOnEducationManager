"use client";
import ManageRecordButton, { DeleteRecordButton } from "@/components/ManageRecordButton";
import { Badge } from "@/components/ui";
import type { ClassRoom, LessonPlanRecord, Staff, Subject } from "@/lib/types";
import { formatBnDate, toBn } from "@/lib/format";
export default function LessonPlanClient({ plans, classes, subjects, staff }: { plans: LessonPlanRecord[]; classes: ClassRoom[]; subjects: Subject[]; staff: Staff[] }) {
  const fields = [
    { key: "teacherId", label: "শিক্ষক", type: "select" as const, required: true, options: staff.filter(s => s.status === "active").map(s => ({ value: s.id, label: s.name })) },
    { key: "classId", label: "শ্রেণি", type: "select" as const, required: true, options: classes.map(c => ({ value: c.id, label: c.name })) },
    { key: "subjectId", label: "বিষয়", type: "select" as const, required: true, options: subjects.map(s => ({ value: s.id, label: s.name })) },
    { key: "date", label: "তারিখ", type: "date" as const, required: true },
    { key: "topic", label: "পাঠের বিষয়", type: "textarea" as const, required: true },
    { key: "status", label: "অবস্থা", type: "select" as const, options: [{ value: "draft", label: "খসড়া" }, { value: "pending", label: "অনুমোদনের অপেক্ষায়" }, { value: "approved", label: "অনুমোদিত" }] },
    { key: "note", label: "নোট" },
  ];
  return <div className="space-y-4"><div className="card flex flex-wrap items-center gap-2 p-3"><span className="text-sm text-gray-600">মোট পাঠ পরিকল্পনা: {toBn(plans.length)}</span><div className="flex-1"/><ManageRecordButton resource="lessonPlans" fields={fields} title="পাঠ পরিকল্পনা যোগ" label="＋ পাঠ পরিকল্পনা"/></div>
    {plans.length ? <div className="grid gap-3 md:grid-cols-2">{plans.map(plan => { const statusLabel = plan.status === "approved" ? "অনুমোদিত" : plan.status === "pending" ? "অপেক্ষমাণ" : "খসড়া"; return <article key={plan.id} className="card p-4"><div className="flex items-start justify-between gap-3"><div><p className="text-xs text-gray-400">{formatBnDate(plan.date)} · {classes.find(c => c.id === plan.classId)?.name}</p><h3 className="mt-1 font-bold">{plan.topic}</h3></div><Badge color={plan.status === "approved" ? "green" : plan.status === "pending" ? "amber" : "gray"}>{statusLabel}</Badge></div><div className="mt-3 flex justify-between border-t pt-3 text-sm"><span>{subjects.find(s => s.id === plan.subjectId)?.name ?? "—"}</span><span className="text-gray-500">শিক্ষক: {staff.find(s => s.id === plan.teacherId)?.name ?? "—"}</span></div>{plan.note && <p className="mt-2 text-sm text-gray-500">{plan.note}</p>}<div className="mt-3 flex justify-end gap-2"><ManageRecordButton resource="lessonPlans" id={plan.id} fields={fields} title="পাঠ পরিকল্পনা সম্পাদনা" label="✏️ সম্পাদনা" buttonClass="btn-ghost !py-1.5 text-xs" initial={{ teacherId: plan.teacherId, classId: plan.classId, subjectId: plan.subjectId, date: plan.date, topic: plan.topic, status: plan.status, note: plan.note ?? "" }}/><DeleteRecordButton resource="lessonPlans" id={plan.id}/></div></article>; })}</div> : <div className="card p-10 text-center text-sm text-gray-500">এখনও কোনো পাঠ পরিকল্পনা নেই। “পাঠ পরিকল্পনা” বোতাম থেকে যোগ করুন।</div>}
  </div>;
}
