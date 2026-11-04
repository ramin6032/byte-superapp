"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

/**
 * پاسخ درخواست گزارش تراکنش کاربر (getUserTransactionReport).
 */
export type TransactionReportItem = {
  workflowName: string;
  orderNo: string;
  orderDate: string;
  servicePrice: string;
  paymentAmount: string;
};

export type UserTransactionReportResponse = {
  hasTransactionReport: boolean;
  TransactionReport: TransactionReportItem[];
};

/**
 * دریافت گزارش تراکنش کاربر.
 *
 * @param username - نام کاربری (netAccUsername)
 * @param nationalCode - کد ملی
 * @param startDate - تاریخ شروع (فرمت: YYYY/MM/DD HH:mm)
 * @param endDate - تاریخ پایان (فرمت: YYYY/MM/DD HH:mm)
 * @returns نتیجه دریافت گزارش تراکنش
 */
export async function getUserTransactionReport(
  username: string,
  nationalCode: string,
  startDate: string,
  endDate: string,
): Promise<ServerActionResponse<UserTransactionReportResponse | null>> {
  try {
    const api = await callCrmApi<UserTransactionReportResponse>(
      "getUserTransactionReport",
      {
        username,
        nationalCode,
        startDate,
        endDate,
      },
    );

    if (api.result === 1) {
      return { ok: true, data: api.response };
    }

    return {
      ok: false,
      message: api.message || "گزارش تراکنش کاربر یافت نشد.",
    };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "transactionReport.getUserTransactionReport",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { username, nationalCode, startDate, endDate },
    });

    if (isFetchError(error))
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );

    throw new Error("دریافت گزارش تراکنش های کاربر با شکست مواجه شد.");
  }
}
