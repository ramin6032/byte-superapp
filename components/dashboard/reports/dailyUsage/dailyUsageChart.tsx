"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  LabelList,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toPersianDigits } from "@/lib/persian";
import { formatReportNumber, reportDate } from "../reportUtils";

type Day = { date: string; value: number };

export default function DailyUsageChart({ data }: { data: Day[] }) {
  const id = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewportWidth, setViewportWidth] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(([entry]) => {
      setViewportWidth(entry.contentRect.width);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const chartWidth = Math.max(392, data.length * 64 + 72, viewportWidth);
  const maximum = Math.max(1, ...data.map((day) => day.value));

  return (
    <div
      ref={containerRef}
      className="w-full min-w-0 overflow-x-auto rounded-xl border border-slate-100 bg-[#FAFCFF]"
      dir="ltr"
      role="region"
      aria-label="نمودار مصرف روزانه"
      tabIndex={0}
    >
      <AreaChart
        width={chartWidth}
        height={280}
        data={data}
        margin={{ top: 32, right: 24, bottom: 8, left: 0 }}
        accessibilityLayer
        desc={data
          .map(
            (day) =>
              `${reportDate(day.date)}: ${formatReportNumber(day.value, 2)} GB`,
          )
          .join("، ")}
      >
        <defs>
          <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0C6FFF" stopOpacity={0.4} />
            <stop offset="100%" stopColor="#0C6FFF" stopOpacity={0.04} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#DFE7F2" strokeDasharray="3 3" />
        <XAxis
          dataKey="date"
          interval={0}
          height={40}
          tickMargin={12}
          padding={{ left: 24, right: 24 }}
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 12, fill: "#64748b" }}
          tickFormatter={(date: string) =>
            toPersianDigits(reportDate(date).slice(5))
          }
        />
        <YAxis
          width={48}
          domain={[0, maximum]}
          tickCount={5}
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: "#64748b" }}
          tickFormatter={(value: number) => formatReportNumber(value)}
          label={{
            value: "GB",
            position: "insideTopLeft",
            dy: -20,
            fontSize: 10,
            fill: "#64748b",
          }}
        />
        <Tooltip
          labelFormatter={(date) => toPersianDigits(reportDate(String(date)))}
          formatter={(value) =>
            `${formatReportNumber(Number(value), 2)} گیگابایت`
          }
          contentStyle={{
            borderRadius: 12,
            borderColor: "#DFE7F2",
            direction: "rtl",
          }}
        />
        <Area
          id={`${id}-usage`}
          type="monotone"
          dataKey="value"
          name="مصرف روزانه"
          stroke="#0C6FFF"
          strokeWidth={1}
          strokeLinecap="round"
          fill={`url(#${id}-fill)`}
          dot={false}
          activeDot={{ r: 4 }}
          isAnimationActive={false}
        >
          <LabelList
            dataKey="value"
            position="top"
            offset={12}
            fontSize={12}
            fontWeight={600}
            fill="#0A2540"
            formatter={(value) => formatReportNumber(Number(value), 2)}
          />
        </Area>
      </AreaChart>
    </div>
  );
}
