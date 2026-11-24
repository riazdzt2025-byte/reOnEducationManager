import { getData } from "@/lib/store";
import { toBn } from "@/lib/format";
import { Badge } from "@/components/ui";
import ManageRecordButton, { DeleteRecordButton } from "@/components/ManageRecordButton";

const subjectFields = [
  { key: "name", label: "বিষয়ের নাম", required: true }, { key: "nameBn", label: "বাংলা নাম" },
  { key: "code", label: "বিষয় কোড" }, { key: "fullMarks", label: "পূর্ণমান", type: "number" as const },
  { key: "passMarks", label: "পাসমান", type: "number" as const },
  { key: "classIds", label: "শ্রেণির ID (কমা দিয়ে)", placeholder: "ফাঁকা রাখলে সব শ্রেণি" },
];

export const dynamic = "force-dynamic";

export default function SubjectsPage() {
  const d = getData();

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-2 p-3">
        <input className="input max-w-xs flex-1" placeholder="বিষয়ের নাম বা কোড…" />
        <select className="input max-w-[180px]">
          <option>সব শ্রেণি</option>
          {d.classes.map((c) => (
            <option key={c.id}>{c.name}</option>
          ))}
        </select>
        <button className="btn-primary">🔍 খুঁজুন</button>
        <div className="flex-1" />
        <ManageRecordButton resource="subjects" fields={subjectFields} title="নতুন বিষয়" label="＋ নতুন বিষয়" />
      </div>

      <p className="text-sm text-gray-500">বিষয় সমূহ — {toBn(d.subjects.length)} টি</p>

      <div className="card overflow-x-auto scroll-thin">
        <table className="w-full min-w-[760px] text-right">
          <thead className="bg-gray-50">
            <tr>
              <th className="th">কোড</th>
              <th className="th">বিষয়ের নাম</th>
              <th className="th">বাংলা নাম</th>
              <th className="th">পূর্ণমান</th>
              <th className="th">পাসমান</th>
              <th className="th">শিক্ষক</th>
              <th className="th">শ্রেণি</th>
              <th className="th">কাজ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {d.subjects.map((s) => {
              const teacher = d.staff.find((t) => t.id === s.teacherId);
              return (
                <tr key={s.id} className="hover:bg-brand-50/40">
                  <td className="td">
                    <Badge color="sky">{s.code}</Badge>
                  </td>
                  <td className="td font-semibold text-gray-900">{s.name}</td>
                  <td className="td text-gray-500">{s.nameBn}</td>
                  <td className="td">{toBn(s.fullMarks)}</td>
                  <td className="td">{toBn(s.passMarks)}</td>
                  <td className="td">{teacher?.name ?? "—"}</td>
                  <td className="td text-gray-500">{toBn(s.classIds.length)} টি</td>
                  <td className="td">
                    <div className="flex gap-1">
                      <ManageRecordButton resource="subjects" id={s.id} fields={subjectFields} title="বিষয় সম্পাদনা" label="✏️" buttonClass="rounded p-1.5 hover:bg-gray-100" initial={{ name: s.name, nameBn: s.nameBn ?? "", code: s.code ?? "", fullMarks: s.fullMarks, passMarks: s.passMarks, classIds: s.classIds.join(", ") }} />
                      <DeleteRecordButton resource="subjects" id={s.id} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
