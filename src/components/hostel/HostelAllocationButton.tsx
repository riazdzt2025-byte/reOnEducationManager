"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { HostelRoom, Student } from "@/lib/types";
import { Modal } from "@/components/ui";
export default function HostelAllocationButton({ students, rooms, allocatedIds }: { students: Student[]; rooms: HostelRoom[]; allocatedIds: string[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false); const [studentId, setStudent] = useState(""); const [roomId, setRoom] = useState(""); const [date, setDate] = useState(new Date().toISOString().slice(0, 10)); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const availableStudents = students.filter(s => s.status === "active" && !allocatedIds.includes(s.id));
  const availableRooms = rooms.filter(r => r.occupied < r.capacity);
  async function save() {
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/manage", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "hostel-allocation", data: { studentId, roomId, fromDate: date } }) });
      const result = await res.json(); if (!res.ok) throw new Error(result.error || "বরাদ্দ ব্যর্থ");
      setOpen(false); router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "বরাদ্দ ব্যর্থ"); }
    finally { setBusy(false); }
  }
  return <><button className="btn-primary" onClick={() => setOpen(true)}>＋ আবাসিক বরাদ্দ</button><Modal open={open} onClose={() => !busy && setOpen(false)} title="হোস্টেল কক্ষ বরাদ্দ"><div className="space-y-3"><div><label className="label">শিক্ষার্থী</label><select className="input" value={studentId} onChange={e => setStudent(e.target.value)}><option value="">নির্বাচন করুন</option>{availableStudents.map(s => <option key={s.id} value={s.id}>{s.name} · {s.admissionNo}</option>)}</select></div><div><label className="label">কক্ষ</label><select className="input" value={roomId} onChange={e => setRoom(e.target.value)}><option value="">নির্বাচন করুন</option>{availableRooms.map(r => <option key={r.id} value={r.id}>{r.name} · খালি {r.capacity - r.occupied} · ৳{r.rent}/মাস</option>)}</select></div><div><label className="label">শুরুর তারিখ</label><input className="input" type="date" value={date} onChange={e => setDate(e.target.value)}/></div>{error && <p className="text-sm text-red-600">{error}</p>}<div className="flex justify-end gap-2"><button className="btn-ghost" disabled={busy} onClick={() => setOpen(false)}>বাতিল</button><button className="btn-primary" disabled={busy || !studentId || !roomId || !availableRooms.length || !availableStudents.length} onClick={save}>{busy ? "সংরক্ষণ…" : "বরাদ্দ নিশ্চিত"}</button></div></div></Modal></>;
}
