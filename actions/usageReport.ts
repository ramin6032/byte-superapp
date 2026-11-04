"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

/**
 * پاسخ درخواست گزارش مصرف کاربر (getUserUsageReport).
 */
export type UserUsageReportResponse = {
  loginTime: string;
  logoutTime: string;
  totalByteIn: number;
  totalByteOut: number;
  totlaCreditUsed: number;
  totlaCreditUserUsed: number;
  useType: string;
  connectionLongHour: number;
  connectionLongMinute: number;
};

/**
 * دریافت گزارش مصرف کاربر در بازه زمانی.
 *
 * @param username - نام کاربری (netAccUsername)
 * @param loginTimeFrom - تاریخ و زمان شروع (فرمت: YYYY/MM/DD HH:mm)
 * @param loginTimeTo - تاریخ و زمان پایان (فرمت: YYYY/MM/DD HH:mm)
 * @returns نتیجه دریافت گزارش مصرف
 */
export async function getUserUsageReport(
  username: string,
  loginTimeFrom: string,
  loginTimeTo: string,
): Promise<ServerActionResponse<UserUsageReportResponse[] | null>> {
  try {
    const api = await callCrmApi<UserUsageReportResponse[]>(
      "getUserUsageReport",
      {
        username,
        loginTimeFrom,
        loginTimeTo,
      },
    );

    if (api.result === 1) {
      return { ok: true, data: api.response };
    }

    return {
      ok: false,
      message: api.message || "گزارش مصرف کاربر یافت نشد.",
    };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "usageReport.getUserUsageReport",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { username, loginTimeFrom, loginTimeTo },
    });

    if (isFetchError(error))
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );

    throw new Error("دریافت گزارش استفاده کاربر با شکست مواجه شد.");
  }
}
