import { getData } from "@/lib/store";
import FeesClient from "@/components/accounts/FeesClient";

export const dynamic = "force-dynamic";

export default function FeesPage() {
  const d = getData();
  return <FeesClient students={d.students} classes={d.classes} payments={d.feePayments} feeHeads={d.feeHeads} />;
}
