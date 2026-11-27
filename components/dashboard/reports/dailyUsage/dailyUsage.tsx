"use client";

import { useMemo } from "react";
import { Button } from "antd";
import { RefreshCw } from "lucide-react";
import { useServerInfo } from "@/hooks/useServerInfo";
import { useUserDailyUsageReport } from "@/hooks/useUserDailyUsageReport";
import { ReportEmpty, ReportError, ReportLoading } from "../ReportFeedback";
import { dailyUsageRange } from "../reportDates";
import { formatReportNumber, reportNumber } from "../reportUtils";
import DailyUsageChart from "./dailyUsageChart";

export default function DailyUsage({
  username,
  customerServiceType,
}: {
  username: string;
  customerServiceType: string;
}) {
  if (customerServiceType === "3") {
    return (
      <ReportEmpty description="مشترکین پهنای باند قادر به مشاهده مصرف روزانه نیستند" />
    );
  }
  return <DailyUsageReport username={username} />;
}

function DailyUsageReport({ username }: { username: string }) {
  const serverInfo = useServerInfo();
  const currentDate = serverInfo.data?.ok
    ? (serverInfo.data.data?.georgianServerCurrentDate ?? "")
    : "";
  const range = useMemo(() => dailyUsageRange(currentDate), [currentDate]);
  const report = useUserDailyUsageReport(
    username,
    range?.from ?? "",
    range?.to ?? "",
  );
  const data = useMemo(() => {
    const usage = report.data?.ok ? report.data.data : null;
    return Object.entries(usage ?? {})
      .sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true }))
      .map(([date, value]) => ({ date, value: reportNumber(value) }));
  }, [report.data]);

  if (serverInfo.isPending) return <ReportLoading />;
  if (serverInfo.error || !range) {
    return (
      <ReportError
        message={
          serverInfo.error || "تاریخ سرور برای دریافت گزارش در دسترس نیست"
        }
        onRetry={() => {
          void serverInfo.refetch();
        }}
      />
    );
  }
  if (report.isPending) return <ReportLoading />;
  if (report.error)
    return (
      <ReportError
        message={report.error}
        onRetry={() => {
          void report.refetch();
        }}
      />
    );
  if (!data.length) return <ReportEmpty />;

  const total = data.reduce((sum, day) => sum + day.value, 0);

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {/* <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium">مصرف ۳۰ روز اخیر</p>
        <Button
          size="small"
          type="text"
          icon={<RefreshCw size={14} />}
          loading={report.isFetching}
          onClick={() => {
            void report.refetch();
          }}
        >
          بروزرسانی
        </Button>
      </div> */}
      <div className="flex flex-wrap justify-around gap-3 rounded-xl bg-[#F3F7FE] p-3 text-sm">
        <p>
          مجموع: <b dir="ltr">{formatReportNumber(total, 2)} GB</b>
        </p>
        <p>
          میانگین روزانه:{" "}
          <b dir="ltr">{formatReportNumber(total / 30, 2)} GB</b>
        </p>
      </div>
      <DailyUsageChart data={data} />
    </div>
  );
}
