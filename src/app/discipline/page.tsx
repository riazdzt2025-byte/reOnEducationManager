import { getData } from "@/lib/store";
import DisciplineClient from "@/components/discipline/DisciplineClient";
export const dynamic = "force-dynamic";
export default function DisciplinePage() {
  const d = getData();
  return <DisciplineClient students={d.students} classes={d.classes} records={d.discipline} />;
}
