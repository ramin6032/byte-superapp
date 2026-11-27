"use client";

import { Card } from "antd";
import { CircleCheck, CircleX, Rocket } from "lucide-react";
import type { SparklerDetailsReportItem } from "@/actions/sparklerDetailsReport";
import { ReportEmpty } from "../ReportFeedback";
import { reportDate, reportDateTime } from "../reportUtils";

function sparklerStatus(sparkler: SparklerDetailsReportItem) {
  switch (sparkler.status) {
    case "expired":
      return {
        icon: (
          <CircleCheck size={28} strokeWidth={1.5} className="text-green-600" />
        ),
        description: `استفاده شده در بازه ${reportDate(sparkler.startDate)} تا ${reportDate(sparkler.endDate)}`,
      };
    case "reserve":
      return {
        icon: <Rocket size={28} strokeWidth={1.5} className="text-blue-600" />,
        description:
          sparkler.expirationDate === "0000/00/00 00:00:00"
            ? "بدون تاریخ انقضا"
            : `رزرو شده تا ${reportDateTime(sparkler.expirationDate)}`,
      };
    case "notValid":
      return {
        icon: <CircleX size={28} strokeWidth={1.5} className="text-red-500" />,
        description: `منقضی شده در تاریخ ${reportDate(sparkler.expirationDate)}`,
      };
    default:
      return {
        icon: <Rocket size={28} strokeWidth={1.5} className="text-blue-600" />,
        description: sparkler.endDate
          ? `بازه استفاده تا ${reportDate(sparkler.endDate)}`
          : "",
      };
  }
}

export default function SparklersReportTable({
  data,
}: {
  data: SparklerDetailsReportItem[];
}) {
  if (!data.length) return <ReportEmpty />;

  return (
    <div className="grid grid-cols-1 gap-3 xl:grid-cols-2 md:overflow-y-auto md:max-h-[396px]">
      {data.map((sparkler, index) => {
        const status = sparklerStatus(sparkler);
        return (
          <Card
            key={`${sparkler.sparklerName}-${sparkler.startDate}-${index}`}
            size="small"
          >
            <div className="flex items-center gap-3">
              <span className="shrink-0" aria-hidden>
                {status.icon}
              </span>
              <div className="flex min-w-0 flex-col gap-2">
                <p className="text-sm font-medium">{sparkler.sparklerName}</p>
                <p className="text-xs leading-6 text-slate-500">
                  {status.description}
                </p>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
