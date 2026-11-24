import { getData } from "@/lib/store";
import DocumentClient from "@/components/documents/DocumentClient";
export const dynamic = "force-dynamic";
export default function DocumentsPage() {
  const d = getData();
  return <DocumentClient students={d.students.filter(s => s.status === "active")} classes={d.classes} school={d.settings}/>;
}
