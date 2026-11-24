import { getData } from "@/lib/store";
import { formatBnDate, formatBnMoney, toBn } from "@/lib/format";
import { Badge } from "@/components/ui";
import Link from "next/link";
import ManageRecordButton, { DeleteRecordButton } from "@/components/ManageRecordButton";

const staffFields = [
  { key: "name", label: "নাম", required: true }, { key: "nameBn", label: "বাংলা নাম" },
  { key: "role", label: "ধরন", type: "select" as const, options: [{ value: "teacher", label: "শিক্ষক" }, { value: "staff", label: "কর্মচারী" }, { value: "admin", label: "প্রশাসক" }] },
  { key: "designation", label: "পদবি" }, { key: "department", label: "বিভাগ" }, { key: "phone", label: "ফোন" },
  { key: "email", label: "ইমেইল" }, { key: "joinDate", label: "যোগদানের তারিখ", type: "date" as const },
  { key: "salary", label: "মাসিক বেতন", type: "number" as const },
  { key: "status", label: "অবস্থা", type: "select" as const, options: [{ value: "active", label: "সক্রিয়" }, { value: "inactive", label: "নিষ্ক্রিয়" }] },
];

export const dynamic = "force-dynamic";

export default function StaffPage() {
  const d = getData();
  const active = d.staff.filter((s) => s.status === "active").length;
  const teachers = d.staff.filter((s) => s.role === "teacher").length;
  const totalSalary = d.staff
    .filter((s) => s.status === "active")
    .reduce((sum, s) => sum + s.salary, 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { icon: "👩‍🏫", label: "মোট কর্মী", value: toBn(d.staff.length), color: "bg-brand-50 text-brand-600" },
          { icon: "✅", label: "সক্রিয়", value: toBn(active), color: "bg-emerald-50 text-emerald-600" },
          { icon: "📚", label: "শিক্ষক", value: toBn(teachers), color: "bg-sky-50 text-sky-600" },
          { icon: "৳", label: "মাসিক বেতন", value: formatBnMoney(totalSalary), color: "bg-amber-50 text-amber-600" },
        ].map((s) => (
          <div key={s.label} className="card flex items-center gap-3 p-4">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg text-lg ${s.color}`}>
              {s.icon}
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-500">{s.label}</p>
              <p className="truncate text-lg font-bold text-gray-900">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card flex flex-wrap items-center gap-2 p-3">
        <input className="input max-w-xs flex-1" placeholder="নাম, ডিজিগনেশন, ফোন…" />
        <select className="input max-w-[180px]">
          <option>সব ধরন</option>
          <option>শিক্ষক</option>
          <option>কর্মচারী</option>
        </select>
        <select className="input max-w-[180px]">
          <option>সব বিভাগ</option>
          {[...new Set(d.staff.map((s) => s.department).filter(Boolean))].map((dep) => (
            <option key={dep}>{dep}</option>
          ))}
        </select>
        <button className="btn-primary">🔍 খুঁজুন</button>
        <div className="flex-1" />
        <button className="btn-ghost">⬇ Excel</button>
        <button className="btn-ghost">📄 PDF</button>
        <ManageRecordButton resource="staff" fields={staffFields} title="নতুন কর্মী" label="＋ নতুন কর্মী" />
      </div>

      <p className="text-sm text-gray-500">কর্মী ও শিক্ষক — {toBn(d.staff.length)} জন</p>

      <div className="card overflow-x-auto scroll-thin">
        <table className="w-full min-w-[860px] text-right">
          <thead className="bg-gray-50">
            <tr>
              <th className="th">কর্মী আইডি</th>
              <th className="th">নাম</th>
              <th className="th">ডিজিগনেশন</th>
              <th className="th">বিভাগ</th>
              <th className="th">ফোন</th>
              <th className="th">যোগদান</th>
              <th className="th">বেতন</th>
              <th className="th">অবস্থা</th>
              <th className="th">কাজ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {d.staff.map((s) => (
              <tr key={s.id} className="hover:bg-brand-50/40">
                <td className="td text-gray-500">{s.employeeId}</td>
                <td className="td font-semibold text-gray-900">
                  {s.name}
                  <span className="block text-[11px] font-normal text-gray-400">{s.nameBn}</span>
                </td>
                <td className="td">{s.designation}</td>
                <td className="td text-gray-500">{s.department ?? "—"}</td>
                <td className="td" style={{ direction: "ltr", textAlign: "right" }}>{s.phone}</td>
                <td className="td text-gray-500">{formatBnDate(s.joinDate)}</td>
                <td className="td font-semibold text-emerald-600">{formatBnMoney(s.salary)}</td>
                <td className="td">
                  <Badge color={s.status === "active" ? "green" : "red"}>
                    {s.status === "active" ? "সক্রিয়" : "নিষ্ক্রিয়"}
                  </Badge>
                </td>
                <td className="td">
                  <div className="flex gap-1">
                    <button className="rounded p-1.5 hover:bg-gray-100" title="দেখুন">👁</button>
                    <ManageRecordButton resource="staff" id={s.id} fields={staffFields} title="কর্মী সম্পাদনা" label="✏️" buttonClass="rounded p-1.5 hover:bg-gray-100" initial={{ name: s.name, nameBn: s.nameBn ?? "", role: s.role, designation: s.designation, department: s.department ?? "", phone: s.phone, email: s.email ?? "", joinDate: s.joinDate, salary: s.salary, status: s.status }} />
                    <DeleteRecordButton resource="staff" id={s.id} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex gap-3">
        <Link href="/accounts/salary-sheet" className="btn-ghost">
          📄 Salary Sheet
        </Link>
        <Link href="/accounts/payroll" className="btn-ghost">
          💵 Payroll
        </Link>
      </div>
    </div>
  );
}
