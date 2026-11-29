"use client";

import { useMemo, useState } from "react";
import type { DashboardStats } from "@/lib/admin-api";

type ChartPeriod = "daily" | "feature" | "monthly";

type ChartPoint = {
  key: string;
  label: string;
  subLabel: string;
  views: number;
  visitors: number;
};

interface AdminVisitorChartProps {
  stats: DashboardStats | null;
}

const periodLabels: Record<ChartPeriod, string> = {
  daily: "Per Hari",
  feature: "Per Fitur",
  monthly: "Per Bulan",
};

function number(value: number) {
  return value.toLocaleString("id-ID");
}

function emptyPoints(period: ChartPeriod): ChartPoint[] {
  const count = period === "daily" ? 7 : period === "feature" ? 8 : 6;
  return Array.from({ length: count }, (_, index) => ({
    key: `${period}-${index}`,
    label: period === "daily" ? `Hari ${index + 1}` : period === "feature" ? `Fitur ${index + 1}` : `Bulan ${index + 1}`,
    subLabel: "",
    views: 0,
    visitors: 0,
  }));
}

function pointsFor(stats: DashboardStats | null, period: ChartPeriod): ChartPoint[] {
  const traffic = stats?.website_traffic;
  if (period === "daily" && traffic?.daily?.length) {
    return traffic.daily.map((item) => ({
      key: item.date,
      label: item.label,
      subLabel: item.sub_label,
      views: item.views,
      visitors: item.unique_visitors,
    }));
  }
  if (period === "feature" && traffic?.by_page?.length) {
    return traffic.by_page.map((item) => ({
      key: item.page_path,
      label: item.label,
      subLabel: "",
      views: item.views,
      visitors: item.unique_visitors,
    }));
  }
  if (period === "monthly" && traffic?.monthly?.length) {
    return traffic.monthly.map((item) => ({
      key: item.month,
      label: item.label,
      subLabel: item.year,
      views: item.views,
      visitors: item.unique_visitors,
    }));
  }
  return emptyPoints(period);
}

function makeCurve(data: ChartPoint[]) {
  const width = 720;
  const paddingX = 18;
  const top = 16;
  const baseline = 214;
  const maxValue = Math.max(1, ...data.map((item) => item.views));
  const points = data.map((item, index) => ({
    x:
      data.length === 1
        ? width / 2
        : paddingX + (index / (data.length - 1)) * (width - paddingX * 2),
    y: baseline - (item.views / maxValue) * (baseline - top),
  }));
  const line = points.reduce((path, point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`;
    const previous = points[index - 1];
    const midpoint = (previous.x + point.x) / 2;
    return `${path} C ${midpoint} ${previous.y}, ${midpoint} ${point.y}, ${point.x} ${point.y}`;
  }, "");

  return { points, line, area: `${line} L ${width - paddingX} ${baseline} L ${paddingX} ${baseline} Z` };
}

/** Grafik trafik aktual dengan filter hari, fitur, dan bulan. */
export default function AdminVisitorChart({ stats }: AdminVisitorChartProps) {
  const [period, setPeriod] = useState<ChartPeriod>("daily");
  const points = useMemo(() => pointsFor(stats, period), [stats, period]);
  const curve = useMemo(() => makeCurve(points), [points]);
  const totalViews = points.reduce((total, item) => total + item.views, 0);
  const totalVisitors = points.reduce((total, item) => total + item.visitors, 0);
  const peak = points.reduce(
    (highest, item) => (item.views > highest.views ? item : highest),
    points[0],
  );

  return (
    <section
      aria-label="Tayangan website pengunjung"
      className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div>
          <h3 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
            Tayangan Website Pengunjung
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Pantau tayangan berdasarkan hari, fitur website, atau bulan.
          </p>
        </div>
        <div
          role="group"
          aria-label="Filter grafik tayangan"
          className="flex rounded-xl border border-slate-200 bg-slate-50 p-1"
        >
          {(Object.keys(periodLabels) as ChartPeriod[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setPeriod(item)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:px-4 ${
                period === item
                  ? "bg-white text-primary shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {periodLabels[item]}
            </button>
          ))}
        </div>
      </header>

      <div className="bg-gradient-to-br from-blue-50/75 via-white to-[#07528c]/[0.08] p-5 sm:p-7">
        <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-stretch">
          <div className="flex flex-col justify-between rounded-2xl border border-blue-100 bg-white/90 p-5 shadow-sm">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {periodLabels[period]}
              </p>
              <p className="mt-2 text-4xl font-bold tracking-tight tabular-nums text-slate-900">
                {number(totalViews)}
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-500">tayangan tercatat</p>
            </div>
            <div className="mt-8 space-y-2 border-t border-blue-100 pt-4 text-xs leading-5 text-slate-500">
              <p>{number(totalVisitors)} pengunjung unik</p>
              <p>
                Tertinggi: <span className="font-semibold text-slate-700">{peak.label}</span> ({peak.views})
              </p>
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-blue-100/90 bg-white/70 px-4 pb-4 pt-5 sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold text-slate-700">{periodLabels[period]}</p>
              <span className="text-[11px] text-slate-400">Nilai aktual</span>
            </div>
            <div className="relative mt-4 h-64 overflow-hidden border-b border-l border-slate-200 sm:h-72">
              {[20, 40, 60, 80].map((position) => (
                <span
                  key={position}
                  aria-hidden="true"
                  className="absolute inset-x-0 border-t border-dashed border-blue-100/90"
                  style={{ bottom: `${position}%` }}
                />
              ))}
              <svg
                viewBox="0 0 720 230"
                preserveAspectRatio="none"
                aria-label={`Grafik ${periodLabels[period].toLowerCase()} tayangan website`}
                className="absolute inset-0 h-full w-full overflow-visible"
              >
                <defs>
                  <linearGradient id="visitor-chart-fill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor="#1594d3" stopOpacity="0.28" />
                    <stop offset="1" stopColor="#1594d3" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                <path d={curve.area} fill="url(#visitor-chart-fill)" />
                <path
                  d={curve.line}
                  fill="none"
                  stroke="#1594d3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="3"
                />
                {curve.points.map((point, index) => (
                  <g key={points[index].key}>
                    <circle cx={point.x} cy={point.y} r="9" fill="#1594d3" opacity="0.14" />
                    <circle cx={point.x} cy={point.y} r="4.5" fill="#1594d3" />
                    <text
                      x={point.x}
                      y={Math.max(14, point.y - 13)}
                      textAnchor="middle"
                      fill="#475569"
                      fontSize="12"
                      fontWeight="700"
                    >
                      {points[index].views}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
            <div className="mt-3 flex justify-around gap-1 px-1 sm:px-3">
              {points.map((item) => (
                <div key={`label-${item.key}`} className="min-w-0 flex-1 text-center">
                  <p className="truncate text-[10px] font-semibold text-slate-600 sm:text-[11px]">{item.label}</p>
                  {item.subLabel && <p className="mt-0.5 truncate text-[10px] text-slate-400">{item.subLabel}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
