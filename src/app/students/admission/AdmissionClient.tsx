"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import StudentForm from "@/components/students/StudentForm";
import type { ClassRoom } from "@/lib/types";

export default function AdmissionClient({ classes }: { classes: ClassRoom[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="card p-5">
        <h2 className="text-lg font-bold text-gray-900">নতুন শিক্ষার্থী ভর্তি ফর্ম</h2>
        <p className="mt-1 text-sm text-gray-500">
          নিচের ফর্মটি পূরণ করে “ভর্তি সম্পন্ন করুন” চাপুন। ভর্তি সম্পন্ন হলে শিক্ষার্থী
          তালিকায় যুক্ত হবে এবং ভর্তিপত্র প্রিন্ট করা যাবে।
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            ["১. ব্যক্তিগত তথ্য", "নাম, জন্মতারিখ, ঠিকানা"],
            ["২. অভিভাবক", "পিতা-মাতা ও যোগাযোগ"],
            ["৩. শিক্ষাগত", "শ্রেণি, শাখা, ফি"],
          ].map(([t, s]) => (
            <div key={t} className="rounded-xl border border-brand-100 bg-brand-50/60 p-3">
              <p className="text-sm font-semibold text-brand-700">{t}</p>
              <p className="text-xs text-gray-500">{s}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button className="btn-primary" onClick={() => { setDone(false); setOpen(true); }}>
            ＋ ফর্ম খুলুন
          </button>
          <button className="btn-ghost" onClick={() => router.push("/students")}>
            শিক্ষার্থী তালিকা দেখুন →
          </button>
        </div>
      </div>

      {done && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          ✅ ভর্তি সফলভাবে সম্পন্ন হয়েছে।{" "}
          <button
            className="font-semibold underline"
            onClick={() => router.push("/students")}
          >
            তালিকায় দেখুন
          </button>
        </div>
      )}

      <StudentForm
        classes={classes}
        open={open}
        onClose={() => setOpen(false)}
        onSaved={() => setDone(true)}
      />
    </div>
  );
}
