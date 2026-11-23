"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge, Modal } from "@/components/ui";
import { formatBnDate } from "@/lib/format";
import type { ClassRoom, Notice } from "@/lib/types";

export default function NoticeClient({
  notices,
  classes,
}: {
  notices: Notice[];
  classes: ClassRoom[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState("all");
  const [busy, setBusy] = useState(false);

  async function publish() {
    if (!title.trim() || !body.trim()) return;
    setBusy(true);
    await fetch("/api/notices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body, audience }),
    });
    setBusy(false);
    setOpen(false);
    setTitle("");
    setBody("");
    router.refresh();
  }

  async function remove(id: string) {
    await fetch(`/api/notices?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <>
      <div className="flex justify-end">
        <button className="btn-primary" onClick={() => setOpen(true)}>
          ＋ নতুন নোটিশ
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {notices.map((n) => (
          <article key={n.id} className="card p-4">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-gray-900">{n.title}</h3>
              <button
                className="rounded p-1 text-red-500 hover:bg-red-50"
                onClick={() => remove(n.id)}
                title="মুছুন"
              >
                🗑
              </button>
            </div>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-600">
              {n.body}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-gray-50 pt-3 text-xs text-gray-400">
              <Badge color={n.published ? "green" : "amber"}>
                {n.published ? "প্রকাশিত" : "খসড়া"}
              </Badge>
              <Badge color="brand">
                {n.audience === "all"
                  ? "সকলের জন্য"
                  : n.audience === "students"
                  ? "শিক্ষার্থী"
                  : n.audience === "staff"
                  ? "কর্মী"
                  : classes.find((c) => c.id === n.audience)?.name ?? n.audience}
              </Badge>
              <span>{formatBnDate(n.date)}</span>
              <span>• {n.createdBy}</span>
            </div>
          </article>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="নতুন নোটিশ প্রকাশ">
        <div className="space-y-3">
          <div>
            <label className="label">শিরোনাম *</label>
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="যেমন: বার্ষিক পরীক্ষার সূচি"
            />
          </div>
          <div>
            <label className="label">বিষয়বস্তু *</label>
            <textarea
              className="input min-h-32"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="নোটিশের বিস্তারিত লিখুন…"
            />
          </div>
          <div>
            <label className="label">প্রাপক</label>
            <select
              className="input"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
            >
              <option value="all">সকলের জন্য</option>
              <option value="students">শিক্ষার্থীদের জন্য</option>
              <option value="staff">কর্মীদের জন্য</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button className="btn-ghost" onClick={() => setOpen(false)}>
              বাতিল
            </button>
            <button className="btn-primary" disabled={busy} onClick={publish}>
              {busy ? "প্রকাশ হচ্ছে…" : "📢 প্রকাশ করুন"}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
