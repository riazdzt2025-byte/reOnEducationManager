import { getData } from "@/lib/store";
import { formatBnDate, toBn } from "@/lib/format";
import NoticeClient from "@/components/notices/NoticeClient";

export const dynamic = "force-dynamic";

export default function NoticesPage() {
  const d = getData();
  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-2 p-3">
        <input className="input max-w-xs flex-1" placeholder="নোটিশ খুঁজুন…" />
        <select className="input max-w-[180px]">
          <option>সব প্রাপক</option>
          <option>সকলের জন্য</option>
          <option>শিক্ষার্থী</option>
          <option>কর্মী</option>
        </select>
        <button className="btn-primary">🔍 খুঁজুন</button>
        <div className="flex-1" />
        <span className="text-sm text-gray-500">{toBn(d.notices.length)} টি নোটিশ</span>
      </div>

      <NoticeClient notices={d.notices} classes={d.classes} />
    </div>
  );
}
