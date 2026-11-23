import { getData } from "@/lib/store";
import AdmissionClient from "./AdmissionClient";

export const dynamic = "force-dynamic";

export default function AdmissionPage() {
  const d = getData();
  return <AdmissionClient classes={d.classes} />;
}
