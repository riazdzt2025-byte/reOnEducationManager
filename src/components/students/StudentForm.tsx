"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui";
import { createStudent, updateStudent } from "@/app/students/actions";
import type { ClassRoom, Student } from "@/lib/types";

const BLOOD = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

export default function StudentForm({
  classes,
  editing,
  open,
  onClose,
  onSaved,
}: {
  classes: ClassRoom[];
  editing?: Student | null;
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [f, setF] = useState<Partial<Student>>({
    admissionDate: editing?.admissionDate ?? new Date().toISOString().slice(0, 10),
    name: editing?.name ?? "",
    gender: editing?.gender ?? "male",
    dob: editing?.dob ?? "",
    bloodGroup: editing?.bloodGroup ?? "",
    religion: editing?.religion ?? "ইসলাম",
    classId: editing?.classId ?? classes[0]?.id ?? "",
    section: editing?.section ?? "ক",
    roll: editing?.roll ?? "",
    phone: editing?.phone ?? "",
    address: editing?.address ?? "",
    fatherName: editing?.fatherName ?? "",
    fatherPhone: editing?.fatherPhone ?? "",
    motherName: editing?.motherName ?? "",
    guardianName: editing?.guardianName ?? "",
    guardianRelation: editing?.guardianRelation ?? "",
    guardianPhone: editing?.guardianPhone ?? "",
    birthRegNo: editing?.birthRegNo ?? "",
    previousSchool: editing?.previousSchool ?? "",
    monthlyFee: editing?.monthlyFee ?? classes[0]?.monthlyFee ?? 0,
  });

  useEffect(() => {
    if (!open) return;
    setF({
      admissionDate: editing?.admissionDate ?? new Date().toISOString().slice(0, 10),
      name: editing?.name ?? "",
      gender: editing?.gender ?? "male",
      dob: editing?.dob ?? "",
      bloodGroup: editing?.bloodGroup ?? "",
      religion: editing?.religion ?? "ইসলাম",
      classId: editing?.classId ?? classes[0]?.id ?? "",
      section: editing?.section ?? "ক",
      roll: editing?.roll ?? "",
      phone: editing?.phone ?? "",
      address: editing?.address ?? "",
      fatherName: editing?.fatherName ?? "",
      fatherPhone: editing?.fatherPhone ?? "",
      motherName: editing?.motherName ?? "",
      guardianName: editing?.guardianName ?? "",
      guardianRelation: editing?.guardianRelation ?? "",
      guardianPhone: editing?.guardianPhone ?? "",
      birthRegNo: editing?.birthRegNo ?? "",
      previousSchool: editing?.previousSchool ?? "",
      monthlyFee: editing?.monthlyFee ?? classes[0]?.monthlyFee ?? 0,
    });
    setError("");
  }, [open, editing, classes]);

  const set = (k: keyof Student, v: unknown) => setF((p) => ({ ...p, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      if (editing) {
        await updateStudent(editing.id, f);
      } else {
        await createStudent(f);
      }
      onClose();
      onSaved?.();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "সংরক্ষণ ব্যর্থ");
    } finally {
      setSaving(false);
    }
  }

  const selectedClass = classes.find((c) => c.id === f.classId);

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title={editing ? `সম্পাদনা: ${editing.name}` : "নতুন শিক্ষার্থী ভর্তি"}
    >
      <form onSubmit={submit} className="space-y-5">
        {error && (
          <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>
        )}

        <fieldset className="rounded-xl border border-gray-100 bg-gray-50/60 p-4">
          <legend className="px-2 text-sm font-bold text-brand-700">ব্যক্তিগত তথ্য</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">শিক্ষার্থীর নাম *</label>
              <input
                required
                className="input"
                value={f.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="যেমন: Tanvir Mollah"
              />
            </div>
            <div>
              <label className="label">লিঙ্গ</label>
              <select
                className="input"
                value={f.gender}
                onChange={(e) => set("gender", e.target.value)}
              >
                <option value="male">ছেলে</option>
                <option value="female">মেয়ে</option>
              </select>
            </div>
            <div>
              <label className="label">জন্ম তারিখ</label>
              <input
                type="date"
                className="input"
                value={f.dob}
                onChange={(e) => set("dob", e.target.value)}
              />
            </div>
            <div>
              <label className="label">রক্তের গ্রুপ</label>
              <select
                className="input"
                value={f.bloodGroup}
                onChange={(e) => set("bloodGroup", e.target.value)}
              >
                <option value="">নির্বাচন করুন</option>
                {BLOOD.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">ধর্ম</label>
              <input
                className="input"
                value={f.religion}
                onChange={(e) => set("religion", e.target.value)}
              />
            </div>
            <div>
              <label className="label">জাতীয়তা</label>
              <input
                className="input"
                value={f.nationality}
                onChange={(e) => set("nationality", e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label">ঠিকানা</label>
              <input
                className="input"
                value={f.address}
                onChange={(e) => set("address", e.target.value)}
                placeholder="বাসা, রোড, এলাকা, শহর"
              />
            </div>
          </div>
        </fieldset>

        <fieldset className="rounded-xl border border-gray-100 bg-gray-50/60 p-4">
          <legend className="px-2 text-sm font-bold text-brand-700">অভিভাবকের তথ্য</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">পিতার নাম *</label>
              <input
                required
                className="input"
                value={f.fatherName}
                onChange={(e) => set("fatherName", e.target.value)}
              />
            </div>
            <div>
              <label className="label">পিতার ফোন</label>
              <input
                className="input"
                value={f.fatherPhone}
                onChange={(e) => set("fatherPhone", e.target.value)}
                placeholder="01XXXXXXXXX"
              />
            </div>
            <div>
              <label className="label">মাতার নাম</label>
              <input
                className="input"
                value={f.motherName}
                onChange={(e) => set("motherName", e.target.value)}
              />
            </div>
            <div>
              <label className="label">অভিভাবকের নাম</label>
              <input
                className="input"
                value={f.guardianName}
                onChange={(e) => set("guardianName", e.target.value)}
              />
            </div>
            <div>
              <label className="label">সম্পর্ক</label>
              <input
                className="input"
                value={f.guardianRelation}
                onChange={(e) => set("guardianRelation", e.target.value)}
                placeholder="যেমন: চাচা"
              />
            </div>
            <div>
              <label className="label">অভিভাবকের ফোন</label>
              <input
                className="input"
                value={f.guardianPhone}
                onChange={(e) => set("guardianPhone", e.target.value)}
                placeholder="01XXXXXXXXX"
              />
            </div>
          </div>
        </fieldset>

        <fieldset className="rounded-xl border border-gray-100 bg-gray-50/60 p-4">
          <legend className="px-2 text-sm font-bold text-brand-700">শিক্ষাগত ও ভর্তি</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">শ্রেণি *</label>
              <select
                required
                className="input"
                value={f.classId}
                onChange={(e) => {
                  const cls = classes.find((c) => c.id === e.target.value);
                  setF((p) => ({
                    ...p,
                    classId: e.target.value,
                    section: cls?.sections[0] ?? p.section,
                    monthlyFee: cls?.monthlyFee ?? p.monthlyFee,
                  }));
                }}
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">শাখা</label>
              <select
                className="input"
                value={f.section}
                onChange={(e) => set("section", e.target.value)}
              >
                {(selectedClass?.sections ?? ["ক"]).map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">ভর্তি তারিখ</label>
              <input
                type="date"
                className="input"
                value={f.admissionDate}
                onChange={(e) => set("admissionDate", e.target.value)}
              />
            </div>
            <div>
              <label className="label">রোল</label>
              <input
                className="input"
                value={f.roll}
                onChange={(e) => set("roll", e.target.value)}
                placeholder="স্বয়ংক্রিয়"
              />
            </div>
            <div>
              <label className="label">জন্মনিবন্ধন নং</label>
              <input
                className="input"
                value={f.birthRegNo}
                onChange={(e) => set("birthRegNo", e.target.value)}
              />
            </div>
            <div>
              <label className="label">ফোন</label>
              <input
                className="input"
                value={f.phone}
                onChange={(e) => set("phone", e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label">পূর্ববর্তী বিদ্যালয়</label>
              <input
                className="input"
                value={f.previousSchool}
                onChange={(e) => set("previousSchool", e.target.value)}
              />
            </div>
            <div>
              <label className="label">মাসিক ফি (৳)</label>
              <input
                type="number"
                className="input"
                value={f.monthlyFee}
                onChange={(e) => set("monthlyFee", Number(e.target.value))}
              />
            </div>
          </div>
        </fieldset>

        <div className="flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-4">
          <button type="button" className="btn-ghost" onClick={onClose}>
            বাতিল
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? "সংরক্ষণ হচ্ছে…" : editing ? "হালনাগাদ করুন" : "✓ ভর্তি সম্পন্ন করুন"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
