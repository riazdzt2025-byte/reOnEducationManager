import { getData } from "@/lib/store";
import SmsClient from "@/components/sms/SmsClient";

export const dynamic = "force-dynamic";

export default function SmsPage() {
  const d = getData();
  return (
    <SmsClient
      students={d.students.filter((s) => s.status === "active")}
      classes={d.classes}
      templates={d.smsTemplates}
      logs={d.smsLogs}
      balance={d.smsBalance}
    />
  );
}
