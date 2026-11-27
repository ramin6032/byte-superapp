"use client";

import { useState } from "react";
import { useUserUsageReport } from "@/hooks/useUserUsageReport";
import ReportDateRange from "../ReportDateRange";
import { ReportEmpty, ReportError, ReportLoading } from "../ReportFeedback";
import type { ReportRange } from "../reportDates";
import ConnectionReportTable from "./connectionReportTable";

export default function ConnectionReportContainer({ username }: { username: string }) {
  const [range, setRange] = useState<ReportRange | null>(null);
  const report = useUserUsageReport(range ? username : "", range?.from ?? "", range?.to ?? "");
  const error = report.error?.message || (report.data && !report.data.ok ? report.data.message : "");

  function getReport(next: ReportRange) {
    if (next.from === range?.from && next.to === range?.to) void report.refetch();
    else setRange(next);
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <ReportDateRange onSubmit={getReport} isLoading={report.isFetching} />
      {!range ? (
        <ReportEmpty description="ابتدا بازه زمانی را انتخاب و دکمه نمایش گزارش را بزنید" />
      ) : report.isPending ? (
        <ReportLoading />
      ) : error ? (
        <ReportError message={error} onRetry={() => { void report.refetch(); }} />
      ) : (
        <ConnectionReportTable data={report.data?.ok ? report.data.data ?? [] : []} />
      )}
    </div>
  );
}
