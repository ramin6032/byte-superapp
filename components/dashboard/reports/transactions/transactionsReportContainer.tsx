"use client";

import { useState } from "react";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import { useUserTransactionReport } from "@/hooks/useUserTransactionReport";
import ReportDateRange from "../ReportDateRange";
import { ReportEmpty, ReportError, ReportLoading } from "../ReportFeedback";
import type { ReportRange } from "../reportDates";
import TransactionsReportTable from "./transactionsReportTable";

type Props = {
  username: string;
  user: Pick<UserInfoResponse, "personType" | "nationalCode" | "companyNationalID">;
};

export default function TransactionReportContainer({ username, user }: Props) {
  const [range, setRange] = useState<ReportRange | null>(null);
  const nationalCode = String(user.personType) === "1" ? user.nationalCode : user.companyNationalID;
  const report = useUserTransactionReport(
    range && nationalCode ? username : "", nationalCode, range?.from ?? "", range?.to ?? "",
  );
  const error = report.error?.message || (report.data && !report.data.ok ? report.data.message : "");

  function getReport(next: ReportRange) {
    if (next.from === range?.from && next.to === range?.to) void report.refetch();
    else setRange(next);
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <ReportDateRange onSubmit={getReport} isLoading={report.isFetching} disabled={!nationalCode} />
      {!nationalCode ? (
        <ReportEmpty description="کد ملی یا شناسه ملی برای دریافت گزارش تراکنش در دسترس نیست" />
      ) : !range ? (
        <ReportEmpty description="ابتدا بازه زمانی را انتخاب و دکمه نمایش گزارش را بزنید" />
      ) : report.isPending ? (
        <ReportLoading />
      ) : error ? (
        <ReportError message={error} onRetry={() => { void report.refetch(); }} />
      ) : (
        <TransactionsReportTable data={report.data?.ok ? report.data.data?.TransactionReport ?? [] : []} />
      )}
    </div>
  );
}
