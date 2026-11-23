"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { mutate } from "@/lib/store-client";
import type { AttendanceRecord, AttendanceStatus, Student } from "@/lib/types";
import { toBn } from "@/lib/format";
import { Empty } from "@/components/ui";

const STATUS_META: Record<
  AttendanceStatus,
  { label: string; active: string; idle: string }
> = {
  present: { label: "হাজির", active: "bg-emerald-600 text-white", idle: "bg-emerald-50 text-emerald-700" },
  late: { label: "দেরি", active: "bg-amber-500 text-white", idle: "bg-amber-50 text-amber-700" },
  leave: { label: "ছুটি", active: "bg-sky-500 text-white", idle: "bg-sky-50 text-sky-700" },
  absent: { label: "অনুপস্থিত", active: "bg-red-600 text-white", idle: "bg-red-50 text-red-700" },
};

const ORDER: AttendanceStatus[] = ["present", "late", "leave", "absent"];

export default function AttendanceClient({
  date,
  students,
  rows,
  classId,
  section,
}: {
  date: string;
  students: Student[];
  rows: AttendanceRecord[];
  classId: string;
  section: string;
}) {
  const router = useRouter();
  const [local, setLocal] = useState<Record<string, AttendanceStatus>>(() => {
    const map: Record<string, AttendanceStatus> = {};
    for (const r of rows) map[r.studentId] = r.status;
    for (const s of students) if (!map[s.id]) map[s.id] = "present";
    return map;
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function setStatus(id: string, st: AttendanceStatus) {
    setLocal((p) => ({ ...p, [id]: st }));
    setSaved(false);
  }

  async function save() {
    setSaving(true);
    // server action via dynamic import of server-only store is not possible from
    // client; use the API route instead.
    await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, classId, section, records: local }),
    });
    setSaving(false);
    setSaved(true);
    router.refresh();
  }

  function markAll(st: AttendanceStatus) {
    const next: Record<string, AttendanceStatus> = {};
    for (const s of students) next[s.id] = st;
    setLocal(next);
    setSaved(false);
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 px-4 py-3">
        <h3 className="flex-1 text-sm font-bold text-gray-800">
          মূল্যায়ন শীট — {toBn(date.split("-")[2])}/{toBn(date.split("-")[1])}/{toBn(date.split("-")[0])}
        </h3>
        <button className="btn-ghost !py-1.5 text-xs" onClick={() => markAll("present")}>
          সব হাজির
        </button>
        <button className="btn-ghost !py-1.5 text-xs" onClick={() => markAll("absent")}>
          সব অনুপস্থিত
        </button>
        <button className="btn-primary !py-1.5 text-xs" onClick={save} disabled={saving}>
          {saving ? "সংরক্ষণ…" : saved ? "✓ সংরক্ষিত" : "সংরক্ষণ করুন"}
        </button>
      </div>

      <div className="overflow-x-auto scroll-thin">
        <table className="w-full min-w-[640px] text-right">
          <thead className="bg-gray-50">
            <tr>
              <th className="th">রোল</th>
              <th className="th">শিক্ষার্থীর নাম</th>
              <th className="th">ভর্তি নং</th>
              <th className="th">অবস্থা</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {students.map((s) => {
              const cur = local[s.id] ?? "present";
              return (
                <tr key={s.id} className="hover:bg-gray-50/70">
                  <td className="td font-semibold">{s.roll}</td>
                  <td className="td font-medium text-gray-900">{s.name}</td>
                  <td className="td text-gray-400">{s.admissionNo}</td>
                  <td className="td">
                    <div className="flex flex-wrap gap-1">
                      {ORDER.map((st) => {
                        const m = STATUS_META[st];
                        const active = cur === st;
                        return (
                          <button
                            key={st}
                            onClick={() => setStatus(s.id, st)}
                            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                              active ? m.active : m.idle + " opacity-70 hover:opacity-100"
                            }`}
                          >
                            {m.label}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {students.length === 0 && <Empty text="এই শ্রেণি-শাখায় কোনো শিক্ষার্থী নেই" />}
      </div>
    </div>
  );
}
