"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui";

type Field = { key: string; label: string; type?: "text" | "number" | "date" | "textarea" | "select"; options?: { value: string; label: string }[]; required?: boolean; placeholder?: string };

export default function ManageRecordButton({
  resource, fields, title, label, initial = {}, id, action = id ? "update" : "create", extraData = {}, onSaved, buttonClass = "btn-primary",
}: {
  resource?: string; fields: Field[]; title: string; label: string; initial?: Record<string, unknown>;
  id?: string; action?: string; extraData?: Record<string, unknown>; onSaved?: () => void; buttonClass?: string;
}) {
  const router = useRouter();
  const initialValues = () => Object.fromEntries(fields.map((field) => [field.key, initial[field.key] ?? (field.type === "select" ? field.options?.[0]?.value ?? "" : "")]));
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Record<string, unknown>>(initialValues);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit() {
    const missing = fields.find((field) => field.required && String(values[field.key] ?? "").trim() === "");
    if (missing) { setError(`${missing.label} আবশ্যক`); return; }
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/manage", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, resource, id, data: { ...values, ...extraData } }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "সংরক্ষণ করা যায়নি");
      setOpen(false); onSaved?.(); router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "অনুরোধ ব্যর্থ হয়েছে"); }
    finally { setBusy(false); }
  }
  return <>
    <button className={buttonClass} type="button" onClick={() => { setValues(initialValues()); setError(""); setOpen(true); }}>{label}</button>
    <Modal open={open} onClose={() => !busy && setOpen(false)} title={title}>
      <div className="space-y-3">
        {fields.map((field) => <div key={field.key}>
          <label className="label">{field.label}</label>
          {field.type === "textarea" ? <textarea className="input min-h-24" required={field.required} placeholder={field.placeholder} value={String(values[field.key] ?? "")} onChange={(e) => setValues((v) => ({ ...v, [field.key]: e.target.value }))} />
            : field.type === "select" ? <select className="input" required={field.required} value={String(values[field.key] ?? "")} onChange={(e) => setValues((v) => ({ ...v, [field.key]: e.target.value }))}><option value="">নির্বাচন করুন</option>{field.options?.map((o) => <option value={o.value} key={o.value}>{o.label}</option>)}</select>
              : <input className="input" type={field.type || "text"} required={field.required} placeholder={field.placeholder} value={String(values[field.key] ?? "")} onChange={(e) => setValues((v) => ({ ...v, [field.key]: e.target.value }))} />}
        </div>)}
        {error && <p role="alert" className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{error}</p>}
        <div className="flex justify-end gap-2"><button className="btn-ghost" type="button" disabled={busy} onClick={() => setOpen(false)}>বাতিল</button><button className="btn-primary" type="button" disabled={busy} onClick={submit}>{busy ? "সংরক্ষণ হচ্ছে…" : "✓ সংরক্ষণ"}</button></div>
      </div>
    </Modal>
  </>;
}

export function DeleteRecordButton({ resource, id }: { resource: string; id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function remove() {
    if (!window.confirm("এই রেকর্ডটি মুছে ফেলবেন?")) return;
    setBusy(true);
    try {
      const response = await fetch("/api/manage", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "delete", resource, id }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "মুছতে ব্যর্থ");
      router.refresh();
    } catch (error) { window.alert(error instanceof Error ? error.message : "মুছতে ব্যর্থ"); }
    finally { setBusy(false); }
  }
  return <button type="button" disabled={busy} onClick={remove} className="rounded p-1.5 text-red-500 hover:bg-red-50" title="মুছুন">{busy ? "…" : "🗑"}</button>;
}
