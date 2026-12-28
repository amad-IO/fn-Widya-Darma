"use client";

import { useMemo, useState } from "react";
import type { DashboardStats } from "@/lib/admin-api";

type ChartPeriod = "daily" | "monthly";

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
  monthly: "Per Bulan",
};

function number(value: number) {
  return value.toLocaleString("id-ID");
}

function emptyPoints(period: ChartPeriod): ChartPoint[] {
  const count = period === "daily" ? 7 : 6;
  return Array.from({ length: count }, (_, index) => ({
    key: `${period}-${index}`,
    label: period === "daily" ? `Hari ${index + 1}` : `Bulan ${index + 1}`,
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

function makeBars(data: ChartPoint[]) {
  const width = 720;
  const paddingX = 24;
  const top = 26;
  const baseline = 214;
  const maxValue = Math.max(1, ...data.map((item) => item.views));
  const slotWidth = (width - paddingX * 2) / data.length;
  const barWidth = Math.max(18, Math.min(58, slotWidth * 0.6));
  const bars = data.map((item, index) => {
    const height = (item.views / maxValue) * (baseline - top);

    return {
      x: paddingX + index * slotWidth + (slotWidth - barWidth) / 2,
      y: baseline - height,
      height,
      width: barWidth,
    };
  });

  return { bars, width, height: 230 };
}

/** Grafik trafik aktual dengan filter hari dan bulan. */
export default function AdminVisitorChart({ stats }: AdminVisitorChartProps) {
  const [period, setPeriod] = useState<ChartPeriod>("daily");
  const points = useMemo(() => pointsFor(stats, period), [stats, period]);
  const bars = useMemo(() => makeBars(points), [points]);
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
            Pantau tayangan berdasarkan hari atau bulan.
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
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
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
              <span className="text-xs text-slate-400">Diagram batang</span>
            </div>
            <div className="overflow-x-auto">
              <div className="min-w-[30rem]">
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
                    viewBox={`0 0 ${bars.width} ${bars.height}`}
                    preserveAspectRatio="none"
                    aria-label={`Grafik ${periodLabels[period].toLowerCase()} tayangan website`}
                    className="absolute inset-0 h-full w-full overflow-visible"
                  >
                    <defs>
                      <linearGradient id="visitor-chart-bar" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0" stopColor="#07528c" />
                        <stop offset="1" stopColor="#1594d3" />
                      </linearGradient>
                    </defs>
                    {bars.bars.map((bar, index) => (
                      <rect
                        key={points[index].key}
                        x={bar.x}
                        y={bar.y}
                        width={bar.width}
                        height={bar.height}
                        rx="7"
                        fill="url(#visitor-chart-bar)"
                      />
                    ))}
                  </svg>
                  {bars.bars.map((bar, index) => (
                    <span
                      key={points[index].key}
                      className="absolute -translate-x-1/2 -translate-y-full text-xs font-bold text-slate-600"
                      style={{
                        left: `${((bar.x + bar.width / 2) / bars.width) * 100}%`,
                        top: `${((bar.y - 4) / bars.height) * 100}%`,
                      }}
                    >
                      {points[index].views}
                    </span>
                  ))}
                </div>
                <div
                  className="mt-3 mx-[3.333%] grid gap-1"
                  style={{ gridTemplateColumns: `repeat(${points.length}, minmax(0, 1fr))` }}
                >
                  {points.map((item) => (
                    <div key={`label-${item.key}`} className="min-w-0 flex-1 text-center">
                      <p className="text-xs font-semibold text-slate-600">{item.label}</p>
                      {item.subLabel && <p className="mt-0.5 text-xs text-slate-400">{item.subLabel}</p>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
