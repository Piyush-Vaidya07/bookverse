"use client";

import React from "react";
import { formatPrice } from "@/lib/utils";

interface ChartPoint {
  label: string;
  value: number;
}

export function BarTrendChart({
  title,
  subtitle,
  data,
  isCurrency = false,
  barColor = "#5B4636",
}: {
  title: string;
  subtitle: string;
  data: ChartPoint[];
  isCurrency?: boolean;
  barColor?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-4">
      <div>
        <h3 className="font-serif text-lg font-semibold text-[#252525]">{title}</h3>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </div>

      {data.length === 0 ? (
        <div className="h-44 flex items-center justify-center text-xs text-muted-foreground">
          No chart data recorded yet.
        </div>
      ) : (
        <div className="h-48 flex items-end gap-2 sm:gap-3 pt-4">
          {data.map((point) => {
            const pct = Math.max(6, Math.round((point.value / max) * 100));
            return (
              <div
                key={point.label}
                className="flex-1 flex flex-col items-center justify-end h-full group"
              >
                <span className="text-[10px] font-semibold text-[#5B4636] opacity-0 group-hover:opacity-100 transition-opacity mb-1 whitespace-nowrap">
                  {isCurrency ? formatPrice(point.value) : point.value}
                </span>
                <div className="w-full flex items-end justify-center h-36">
                  <div
                    className="w-full max-w-[36px] rounded-t-lg transition-all duration-300 group-hover:opacity-85"
                    style={{ height: `${pct}%`, backgroundColor: barColor }}
                    title={`${point.label}: ${isCurrency ? formatPrice(point.value) : point.value}`}
                  />
                </div>
                <span className="mt-2 text-[10px] text-muted-foreground truncate max-w-full">
                  {point.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function HorizontalBreakdownChart({
  title,
  subtitle,
  data,
}: {
  title: string;
  subtitle: string;
  data: ChartPoint[];
}) {
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="rounded-2xl border border-[#EDE5DC] bg-white p-6 shadow-soft space-y-4">
      <div>
        <h3 className="font-serif text-lg font-semibold text-[#252525]">{title}</h3>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </div>
      {data.length === 0 ? (
        <p className="py-10 text-center text-xs text-muted-foreground">
          Category sales will populate as orders arrive.
        </p>
      ) : (
        <div className="space-y-3">
          {data.map((row) => (
            <div key={row.label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-[#252525]">{row.label}</span>
                <span className="font-semibold text-[#5B4636]">{formatPrice(row.value)}</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#EDE5DC] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#E9A23B]"
                  style={{ width: `${Math.max(4, Math.round((row.value / max) * 100))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
