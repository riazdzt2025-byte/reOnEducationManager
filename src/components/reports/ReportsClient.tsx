"use client";
import { useEffect, useMemo, useState } from "react";
import { BarChart, Section } from "@/components/ui";
import { formatBnMoney, toBn } from "@/lib/format";
import type { AttendanceRecord, ClassRoom, Exam, FeePayment, Income, MarkEntry, Staff, Student } from "@/lib/types";

type ReportKind = "students" | "attendance" | "fees" | "staff" | "results" | "accounts";
type RowSet = { headers: string[]; rows: string[][] };
const CREDIT = "Software Developed & Maintained by Habibur Rahman Riaz";
export default function ReportsClient({ students, classes, attendance, payments, income, expenses, staff, exams, marks }: { students: Student[]; classes: ClassRoom[]; attendance: AttendanceRecord[]; payments: FeePayment[]; income: Income[]; expenses: { date: string; category: string; title?: string; amount: number; method?: string }[]; staff: Staff[]; exams: Exam[]; marks: MarkEntry[] }) {
  const today = new Date().toISOString().slice(0, 10);
  const [from, setFrom] = useState(`${today.slice(0, 7)}-01`);
  const [to, setTo] = useState(today);
  const [classId, setClassId] = useState("");
  const [printKind, setPrintKind] = useState<ReportKind | "">("");
  const reportCards: { icon: string; title: string; desc: string; kind: ReportKind }[] = [
    { icon: "🎓", title: "শিক্ষার্থী তালিকা", desc: "শ্রেণি, শাখা ও অবস্থা অনুযায়ী শিক্ষার্থী তথ্য", kind: "students" },
    { icon: "🗓", title: "উপস্থিতি রিপোর্ট", desc: "দৈনিক ও মাসিক হাজিরা সারাংশ", kind: "attendance" },
    { icon: "৳", title: "ফি আদায় ও বকেয়া", desc: "ফি আদায়, রসিদ ও বকেয়া বিবরণ", kind: "fees" },
    { icon: "👩‍🏫", title: "কর্মী ও বেতন", desc: "কর্মী তালিকা, বেতন ও ভাতা বিবরণী", kind: "staff" },
    { icon: "📝", title: "পরীক্ষার ফলাফল", desc: "বিষয়ভিত্তিক নম্বর ও ফলাফল", kind: "results" },
    { icon: "📈", title: "আয়-ব্যয় বিবরণী", desc: "তারিখ ও ক্যাটাগরি ভিত্তিক আর্থিক রিপোর্ট", kind: "accounts" },
  ];
  const inRange = (date: string) => date >= from && date <= to;
  const monthSummary = useMemo(() => {
    const inc = income.filter(x => x.date >= from && x.date <= to).reduce((s, x) => s + x.amount, 0);
    const exp = expenses.filter(x => x.date >= from && x.date <= to).reduce((s, x) => s + x.amount, 0);
    const att = attendance.filter(x => x.date >= from && x.date <= to);
    return { inc, exp, att };
  }, [from, to, income, expenses, attendance]);
  function reportData(kind: ReportKind): RowSet {
    const scopedStudents = students.filter(s => (!classId || s.classId === classId) && s.status === "active");
    if (kind === "students") return { headers: ["ভর্তি নম্বর", "শিক্ষার্থী", "শ্রেণি", "শাখা", "রোল", "অভিভাবক", "ফোন", "মাসিক ফি"], rows: scopedStudents.map(s => [s.admissionNo, s.name, classes.find(c => c.id === s.classId)?.name ?? "", s.section, s.roll, s.fatherName, s.fatherPhone ?? "", String(s.monthlyFee)]) };
    if (kind === "attendance") return { headers: ["তারিখ", "শিক্ষার্থী", "শ্রেণি", "শাখা", "অবস্থা"], rows: attendance.filter(a => (!classId || a.classId === classId) && inRange(a.date)).map(a => [a.date, students.find(s => s.id === a.studentId)?.name ?? "", classes.find(c => c.id === a.classId)?.name ?? "", a.section, a.status]) };
    if (kind === "fees") return { headers: ["রসিদ", "তারিখ", "শিক্ষার্থী", "মাস", "পরিমাণ", "মাধ্যম"], rows: payments.filter(p => inRange(p.date) && (!classId || students.find(s => s.id === p.studentId)?.classId === classId)).map(p => [p.receiptNo, p.date, students.find(s => s.id === p.studentId)?.name ?? "", p.month ?? "", String(p.amount), p.method]) };
    if (kind === "staff") return { headers: ["আইডি", "নাম", "পদবি", "বিভাগ", "ফোন", "যোগদান", "বেতন"], rows: staff.filter(s => inRange(s.joinDate)).map(s => [s.employeeId, s.name, s.designation, s.department ?? "", s.phone, s.joinDate, String(s.salary)]) };
    if (kind === "results") return { headers: ["পরীক্ষা", "শিক্ষার্থী", "বিষয়", "প্রাপ্ত নম্বর"], rows: marks.filter(m => { const exam = exams.find(e => e.id === m.examId); const student = students.find(s => s.id === m.studentId); return !!exam && inRange(exam.startDate) && (!classId || exam.classId === classId) && (!classId || student?.classId === classId); }).map(m => [exams.find(e => e.id === m.examId)?.name ?? "", students.find(s => s.id === m.studentId)?.name ?? "", m.subjectId, String(m.marks)]) };
    return { headers: ["ধরন", "তারিখ", "ক্যাটাগরি", "বিবরণ", "পরিমাণ"], rows: [...income.map(x => ["আয়", x.date, x.category, x.title, String(x.amount)]), ...expenses.map(x => ["ব্যয়", x.date, x.category, x.title ?? "", String(x.amount)])].filter(x => inRange(x[1])) };
  }
  function exportCsv(kind: ReportKind) {
    const data = reportData(kind);
    const csv = [data.headers, ...data.rows].map(row => row.map(cell => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = `reOnEduMan-${kind}-${from}.csv`; a.click(); URL.revokeObjectURL(url);
  }
  useEffect(() => {
    if (!printKind) return;
    const timer = window.setTimeout(() => window.print(), 120);
    const afterPrint = () => setPrintKind("");
    window.addEventListener("afterprint", afterPrint);
    return () => { window.clearTimeout(timer); window.removeEventListener("afterprint", afterPrint); };
  }, [printKind]);
  const printable = printKind ? reportData(printKind) : null;
  const printTitle = reportCards.find(r => r.kind === printKind)?.title;
  return <>
    <div className="space-y-4 print:hidden">
      <div className="card flex flex-wrap items-end gap-2 p-3"><div><label className="label">শুরুর তারিখ</label><input type="date" className="input" value={from} onChange={e => setFrom(e.target.value)}/></div><div><label className="label">শেষ তারিখ</label><input type="date" className="input" value={to} onChange={e => setTo(e.target.value)}/></div><div><label className="label">শ্রেণি</label><select className="input" value={classId} onChange={e => setClassId(e.target.value)}><option value="">সব শ্রেণি</option>{classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div><span className="text-xs text-gray-500">ফিল্টার তারিখ: {from} — {to}</span></div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><div className="card p-4"><p className="text-xs text-gray-500">মোট শিক্ষার্থী</p><p className="mt-1 text-xl font-bold">{toBn(students.filter(s => s.status === "active" && (!classId || s.classId === classId)).length)}</p></div><div className="card p-4"><p className="text-xs text-gray-500">উপস্থিতি রেকর্ড</p><p className="mt-1 text-xl font-bold">{toBn(monthSummary.att.length)}</p></div><div className="card p-4"><p className="text-xs text-gray-500">মোট আয়</p><p className="mt-1 text-xl font-bold text-emerald-600">{formatBnMoney(monthSummary.inc)}</p></div><div className="card p-4"><p className="text-xs text-gray-500">মোট ব্যয়</p><p className="mt-1 text-xl font-bold text-red-500">{formatBnMoney(monthSummary.exp)}</p></div></div>
      <Section title="রিপোর্ট ও PDF"><div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{reportCards.map(r => <article key={r.kind} className="rounded-xl border border-gray-100 p-4 hover:border-brand-200 hover:shadow-sm"><div className="flex items-start justify-between"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-xl">{r.icon}</div><button onClick={() => exportCsv(r.kind)} className="btn-primary !py-1.5 text-xs">⬇ CSV</button></div><h3 className="mt-3 font-bold text-gray-900">{r.title}</h3><p className="mt-1 text-xs text-gray-500">{r.desc}</p><div className="mt-3 flex gap-2"><button className="btn-ghost flex-1 justify-center !py-1.5 text-xs" onClick={() => exportCsv(r.kind)}>📊 Excel / CSV</button><button className="btn-ghost flex-1 justify-center !py-1.5 text-xs" onClick={() => setPrintKind(r.kind)}>📄 PDF / Print</button></div></article>)}</div></Section>
      <Section title="মাসিক আয়-ব্যয় চিত্র"><BarChart data={[{ label: "আয়", value: monthSummary.inc }, { label: "ব্যয়", value: monthSummary.exp }, { label: "ব্যালেন্স", value: monthSummary.inc - monthSummary.exp }]} height={140}/></Section>
    </div>
    {printKind && printable && <section className="report-print hidden print:block"><h1>{printTitle} — reOnEduMan</h1><p>সময়সীমা: {from} — {to}{classId ? ` · শ্রেণি: ${classes.find(c => c.id === classId)?.name ?? ""}` : ""}</p><table><thead><tr>{printable.headers.map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{printable.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell || "—"}</td>)}</tr>)}</tbody></table><small>{CREDIT}</small></section>}
  </>;
}
