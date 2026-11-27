"use client";

import { useUserDiscountCodeReport } from "@/hooks/useUserDiscountCodeReport";
import { ReportError, ReportLoading } from "../ReportFeedback";
import DiscountCodesReportTable from "./discountCodesReportTable";

export default function DiscountCodesReportContainer({ username }: { username: string }) {
  const report = useUserDiscountCodeReport(username);

  if (report.isPending) return <ReportLoading />;
  if (report.error) return <ReportError message={report.error} onRetry={() => { void report.refetch(); }} />;

  return <DiscountCodesReportTable data={report.data?.ok ? report.data.data ?? [] : []} />;
}
