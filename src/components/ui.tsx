"use client";

import type { ReactNode } from "react";

export function StatCard({
  label,
  value,
  sub,
  accent = "brand",
  icon,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: "brand" | "emerald" | "amber" | "red" | "sky";
  icon?: ReactNode;
}) {
  const accents: Record<string, string> = {
    brand: "bg-brand-50 text-brand-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
    sky: "bg-sky-50 text-sky-600",
  };
  return (
    <div className="card flex items-start gap-3 p-4">
      {icon && (
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${accents[accent]}`}>
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <p className="truncate text-xs font-medium text-gray-500">{label}</p>
        <p className="mt-0.5 truncate text-xl font-bold text-gray-900">{value}</p>
        {sub && <p className="mt-0.5 truncate text-[11px] text-gray-400">{sub}</p>}
      </div>
    </div>
  );
}

export function Section({
  title,
  extra,
  children,
  className = "",
}: {
  title?: string;
  extra?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`card p-4 sm:p-5 ${className}`}>
      {(title || extra) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {title && <h2 className="text-base font-bold text-gray-900">{title}</h2>}
          {extra}
        </div>
      )}
      {children}
    </section>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4">
      <div
        className={`flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl ${
          wide ? "sm:max-w-3xl" : "sm:max-w-lg"
        }`}
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h3 className="text-base font-bold text-gray-900">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
            aria-label="বন্ধ"
          >
            ✕
          </button>
        </div>
        <div className="scroll-thin flex-1 overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  );
}

export function Badge({
  children,
  color = "gray",
}: {
  children: ReactNode;
  color?: "gray" | "green" | "red" | "amber" | "brand" | "sky";
}) {
  const colors = {
    gray: "bg-gray-100 text-gray-600",
    green: "bg-emerald-50 text-emerald-700",
    red: "bg-red-50 text-red-600",
    amber: "bg-amber-50 text-amber-700",
    brand: "bg-brand-50 text-brand-700",
    sky: "bg-sky-50 text-sky-700",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${colors[color]}`}>
      {children}
    </span>
  );
}

export function Empty({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-50 text-2xl">
        📭
      </div>
      <p className="text-sm text-gray-500">{text}</p>
    </div>
  );
}

/** Simple SVG bar chart used on the dashboard (no chart library) */
export function BarChart({
  data,
  height = 160,
}: {
  data: { label: string; value: number }[];
  height?: number;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div>
      <div className="flex items-end gap-2 sm:gap-3" style={{ height }}>
        {data.map((d, i) => (
          <div key={i} className="group flex flex-1 flex-col items-center justify-end gap-1">
            <span className="text-[10px] font-semibold text-gray-500 opacity-0 transition group-hover:opacity-100">
              {d.value.toLocaleString("en-US")}
            </span>
            <div
              className="w-full rounded-t bg-brand-500 transition group-hover:bg-brand-600"
              style={{ height: `${Math.max((d.value / max) * (height - 24), 4)}px` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 sm:gap-3">
        {data.map((d, i) => (
          <div key={i} className="flex-1 truncate text-center text-[10px] text-gray-500">
            {d.label}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Smooth responsive SVG area chart matching the dashboard reference. */
export function AreaChart({
  data,
  height = 220,
  color = "#0f9b8e",
}: {
  data: { label: string; value: number }[];
  height?: number;
  color?: string;
}) {
  const width = 720;
  const pad = { top: 16, right: 16, bottom: 30, left: 42 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const max = Math.max(...data.map((d) => d.value), 1) * 1.15;
  const points = data.map((d, i) => ({
    x: pad.left + (data.length <= 1 ? innerW / 2 : (i / (data.length - 1)) * innerW),
    y: pad.top + innerH - (d.value / max) * innerH,
    ...d,
  }));
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const area = `${line} L${pad.left + innerW},${pad.top + innerH} L${pad.left},${pad.top + innerH} Z`;
  return (
    <div className="w-full overflow-hidden">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="সময়ের সঙ্গে পরিবর্তনের চার্ট">
        <defs>
          <linearGradient id="dashboard-area-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.2" />
            <stop offset="100%" stopColor={color} stopOpacity="0.015" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((i) => {
          const y = pad.top + (innerH * i) / 3;
          return <line key={i} x1={pad.left} x2={pad.left + innerW} y1={y} y2={y} stroke="#ececf3" strokeDasharray="4 5" />;
        })}
        <path d={area} fill="url(#dashboard-area-fill)" />
        <path d={line} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="4" fill="white" stroke={color} strokeWidth="2.5" />)}
        {points.map((p, i) => <text key={`label-${i}`} x={p.x} y={height - 7} textAnchor="middle" fontSize="11" fill="#8b8b99">{p.label}</text>)}
      </svg>
    </div>
  );
}

/** Donut chart via stroke-dasharray — used for attendance/performance panels */
export function Donut({
  segments,
  size = 140,
  centerLabel,
  centerValue,
}: {
  segments: { label: string; value: number; color: string }[];
  size?: number;
  centerLabel?: string;
  centerValue?: string;
}) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const r = 54;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex flex-wrap items-center gap-4">
      <svg width={size} height={size} viewBox="0 0 140 140" className="-rotate-90">
        {segments.map((s, i) => {
          const len = (s.value / total) * c;
          const el = (
            <circle
              key={i}
              cx="70"
              cy="70"
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth="16"
              strokeDasharray={`${len} ${c - len}`}
              strokeDashoffset={-offset}
            />
          );
          offset += len;
          return el;
        })}
        <circle cx="70" cy="70" r="40" fill="white" />
      </svg>
      <div className="min-w-0">
        {centerValue && (
          <p className="text-2xl font-bold text-gray-900">{centerValue}</p>
        )}
        {centerLabel && <p className="text-xs text-gray-500">{centerLabel}</p>}
        <ul className="mt-2 space-y-1">
          {segments.map((s, i) => (
            <li key={i} className="flex items-center gap-2 text-xs text-gray-600">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
              <span className="flex-1">{s.label}</span>
              <span className="font-semibold">
                {Math.round((s.value / total) * 100)}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
