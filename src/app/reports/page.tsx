import { getData } from "@/lib/store";
import ReportsClient from "@/components/reports/ReportsClient";

export const dynamic = "force-dynamic";

export default function ReportsPage() {
  const d=getData();
  return <ReportsClient students={d.students} classes={d.classes} attendance={d.attendance} payments={d.feePayments} income={d.income} expenses={d.expenses} staff={d.staff} exams={d.exams} marks={d.marks}/>;
}
