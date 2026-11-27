"use client";

import { useUserSparklerDetailsReport } from "@/hooks/useUserSparklerDetailsReport";
import { ReportError, ReportLoading } from "../ReportFeedback";
import SparklersReportTable from "./sparklersReportTable";

export default function SparklerReportContainer({ username, serviceType }: { username: string; serviceType: string }) {
  const report = useUserSparklerDetailsReport(username, serviceType);
  const error = report.error?.message || (report.data && !report.data.ok ? report.data.message : "");

  if (report.isPending) return <ReportLoading />;
  if (error) return <ReportError message={error} onRetry={() => { void report.refetch(); }} />;

  return <SparklersReportTable data={report.data?.ok ? report.data.data?.sparklerLogReport ?? [] : []} />;
}
