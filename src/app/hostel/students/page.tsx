import { getData } from "@/lib/store";
import { formatBnMoney, formatBnDate } from "@/lib/format";
import Link from "next/link";
import HostelAllocationButton from "@/components/hostel/HostelAllocationButton";
export const dynamic = "force-dynamic";
export default function HostelStudents() {
  const d = getData();
  const allocatedIds = d.allocations.map(a => a.studentId);
  return <div className="space-y-4"><div className="flex gap-1 rounded-xl bg-white p-1 shadow-sm"><Link href="/hostel/rooms" className="rounded-lg px-4 py-2 text-sm">কক্স/রুম</Link><Link href="/hostel/students" className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white">ছাত্রছাত্রী</Link><Link href="/hostel/rent" className="rounded-lg px-4 py-2 text-sm">ভাড়া</Link></div><div className="card flex gap-2 p-3"><input className="input max-w-xs" placeholder="শিক্ষার্থী খুঁজুন"/><button className="btn-primary">🔍 খুঁজুন</button><div className="flex-1"/><HostelAllocationButton students={d.students} rooms={d.rooms} allocatedIds={allocatedIds}/></div><div className="card overflow-x-auto"><table className="w-full min-w-[700px] text-right"><thead className="bg-gray-50"><tr>{["শিক্ষার্থী", "শ্রেণি", "কক্ষ", "বরাদ্দ তারিখ", "মাসিক ভাড়া", "অবস্থা"].map(x => <th key={x} className="th">{x}</th>)}</tr></thead><tbody className="divide-y">{d.allocations.map(a => { const s = d.students.find(x => x.id === a.studentId); const r = d.rooms.find(x => x.id === a.roomId); return <tr key={a.id}><td className="td font-semibold">{s?.name}</td><td className="td">{d.classes.find(c => c.id === s?.classId)?.name}</td><td className="td">{r?.name}</td><td className="td">{formatBnDate(a.fromDate)}</td><td className="td">{formatBnMoney(a.rent)}</td><td className="td">সক্রিয়</td></tr>; })}</tbody></table>{!d.allocations.length && <p className="p-5 text-center text-sm text-gray-500">এখনও কোনো আবাসিক বরাদ্দ নেই।</p>}</div></div>;
}
