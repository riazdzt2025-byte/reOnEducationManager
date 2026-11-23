"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge, Empty, Modal } from "@/components/ui";
import { formatBnDate, formatBnMoney, toBn } from "@/lib/format";
import {
  deleteStudent,
  setStudentStatus,
  updateStudent,
} from "@/app/students/actions";
import StudentForm from "./StudentForm";
import type { ClassRoom, FeePayment, Student } from "@/lib/types";

export default function StudentsClient({
  students,
  classes,
  feePayments,
}: {
  students: Student[];
  classes: ClassRoom[];
  feePayments: FeePayment[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<Student | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [viewing, setViewing] = useState<Student | null>(null);
  const [confirmDel, setConfirmDel] = useState<Student | null>(null);
  const [busy, setBusy] = useState(false);

  const className = (id: string) => classes.find((c) => c.id === id)?.name ?? "—";

  const studentPayments = (id: string) =>
    feePayments.filter((p) => p.studentId === id);

  async function toggleStatus(s: Student) {
    setBusy(true);
    await setStudentStatus(s.id, s.status === "active" ? "inactive" : "active");
    setBusy(false);
    router.refresh();
  }

  async function doDelete() {
    if (!confirmDel) return;
    setBusy(true);
    await deleteStudent(confirmDel.id);
    setBusy(false);
    setConfirmDel(null);
    router.refresh();
  }

  return (
    <>
      <div className="card overflow-x-auto scroll-thin">
        <table className="w-full min-w-[900px] text-right">
          <thead className="bg-gray-50">
            <tr>
              <th className="th">ভর্তি তারিখ</th>
              <th className="th">শ্রেণি</th>
              <th className="th">শাখা</th>
              <th className="th">রোল</th>
              <th className="th">শিক্ষার্থীর নাম</th>
              <th className="th">পিতার নাম</th>
              <th className="th">মাসিক ফি</th>
              <th className="th">অবস্থা</th>
              <th className="th">কাজ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {students.map((s) => (
              <tr key={s.id} className="hover:bg-brand-50/40">
                <td className="td text-gray-500">{formatBnDate(s.admissionDate)}</td>
                <td className="td">{className(s.classId)}</td>
                <td className="td">{s.section}</td>
                <td className="td">{s.roll}</td>
                <td className="td font-semibold text-gray-900">
                  <button className="hover:text-brand-600" onClick={() => setViewing(s)}>
                    {s.name}
                  </button>
                  <span className="mr-2 text-[11px] font-normal text-gray-400">
                    {s.admissionNo}
                  </span>
                </td>
                <td className="td text-gray-500">{s.fatherName}</td>
                <td className="td font-semibold text-red-500">
                  {formatBnMoney(s.monthlyFee)}
                </td>
                <td className="td">
                  <button
                    disabled={busy}
                    onClick={() => toggleStatus(s)}
                    title="ক্লিক করে অবস্থা বদলান"
                  >
                    <Badge color={s.status === "active" ? "green" : "red"}>
                      {s.status === "active" ? "সক্রিয় ●" : "নিষ্ক্রিয় ●"}
                    </Badge>
                  </button>
                </td>
                <td className="td">
                  <div className="flex items-center gap-1">
                    <button
                      className="rounded p-1.5 text-sky-600 hover:bg-sky-50"
                      title="বিস্তারিত"
                      onClick={() => setViewing(s)}
                    >
                      👁
                    </button>
                    <button
                      className="rounded p-1.5 text-gray-500 hover:bg-gray-100"
                      title="সম্পাদনা"
                      onClick={() => {
                        setEditing(s);
                        setFormOpen(true);
                      }}
                    >
                      ✏️
                    </button>
                    <button
                      className="rounded p-1.5 text-gray-500 hover:bg-gray-100"
                      title="কার্ড"
                      onClick={() => setViewing(s)}
                    >
                      🪪
                    </button>
                    <button
                      className="rounded p-1.5 text-red-500 hover:bg-red-50"
                      title="মুছুন"
                      onClick={() => setConfirmDel(s)}
                    >
                      🗑
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {students.length === 0 && <Empty text="কোনো শিক্ষার্থী পাওয়া যায়নি" />}
      </div>

      {/* create/edit form */}
      <StudentForm
        classes={classes}
        editing={editing}
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
      />

      {/* detail modal */}
      <Modal
        open={!!viewing}
        onClose={() => setViewing(null)}
        wide
        title={viewing?.name ?? ""}
      >
        {viewing && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 rounded-xl bg-brand-50 p-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-600 text-2xl font-bold text-white">
                {viewing.name.slice(0, 1)}
              </div>
              <div>
                <p className="text-lg font-bold text-gray-900">{viewing.name}</p>
                <p className="text-sm text-gray-600">
                  {viewing.admissionNo} • {className(viewing.classId)} — শাখা{" "}
                  {viewing.section} • রোল {viewing.roll}
                </p>
                <div className="mt-1">
                  <Badge color={viewing.status === "active" ? "green" : "red"}>
                    {viewing.status === "active" ? "সক্রিয়" : "নিষ্ক্রিয়"}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ["জন্ম তারিখ", formatBnDate(viewing.dob)],
                ["লিঙ্গ", viewing.gender === "male" ? "ছেলে" : "মেয়ে"],
                ["রক্তের গ্রুপ", viewing.bloodGroup ?? "—"],
                ["ধর্ম", viewing.religion ?? "—"],
                ["ফোন", viewing.phone ?? "—"],
                ["ঠিকানা", viewing.address ?? "—"],
                ["পিতা", viewing.fatherName],
                ["পিতার ফোন", viewing.fatherPhone ?? "—"],
                ["মাতা", viewing.motherName ?? "—"],
                ["অভিভাবক", viewing.guardianName ?? "—"],
                ["জন্মনিবন্ধন", viewing.birthRegNo ?? "—"],
                ["মাসিক ফি", formatBnMoney(viewing.monthlyFee)],
                ["ভর্তি তারিখ", formatBnDate(viewing.admissionDate)],
                ["পূর্ববর্তী বিদ্যালয়", viewing.previousSchool ?? "—"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg border border-gray-100 px-3 py-2">
                  <p className="text-[11px] text-gray-400">{k}</p>
                  <p className="text-sm font-medium text-gray-800">{v || "—"}</p>
                </div>
              ))}
            </div>

            <div>
              <h4 className="mb-2 text-sm font-bold text-gray-700">ফি পরিশোধের ইতিহাস</h4>
              <div className="card max-h-48 overflow-y-auto">
                <table className="w-full text-right">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="th">রসিদ</th>
                      <th className="th">তারিখ</th>
                      <th className="th">মাস</th>
                      <th className="th">পরিমাণ</th>
                      <th className="th">মাধ্যম</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {studentPayments(viewing.id).map((p) => (
                      <tr key={p.id}>
                        <td className="td">{p.receiptNo}</td>
                        <td className="td">{formatBnDate(p.date)}</td>
                        <td className="td">{p.month ?? "—"}</td>
                        <td className="td font-semibold">{formatBnMoney(p.amount)}</td>
                        <td className="td">{p.method}</td>
                      </tr>
                    ))}
                    {studentPayments(viewing.id).length === 0 && (
                      <tr>
                        <td colSpan={5} className="td py-6 text-center text-gray-400">
                          কোনো পরিশোধ নেই
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* delete confirm */}
      <Modal
        open={!!confirmDel}
        onClose={() => setConfirmDel(null)}
        title="শিক্ষার্থী মুছবেন?"
      >
        <p className="text-sm text-gray-600">
          <b>{confirmDel?.name}</b> ({confirmDel?.admissionNo}) স্থায়ীভাবে মুছে ফেলা হবে।
          এটি পূর্বাবস্থায় ফিরানো যাবে না।
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn-ghost" onClick={() => setConfirmDel(null)}>
            বাতিল
          </button>
          <button className="btn-danger" disabled={busy} onClick={doDelete}>
            {busy ? "মুছছে…" : "হ্যাঁ, মুছুন"}
          </button>
        </div>
      </Modal>
    </>
  );
}
