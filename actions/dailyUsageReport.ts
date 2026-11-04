"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

/**
 * پاسخ درخواست گزارش مصرف روزانه کاربر (getUserDailyUsageReport).
 * کلید: تاریخ (رشته)، مقدار: میزان مصرف (عدد).
 */
export type UserDailyUsageReportResponse = Record<string, number>;

/**
 * دریافت گزارش مصرف روزانه کاربر در بازه زمانی.
 *
 * @param username - نام کاربری (netAccUsername)
 * @param loginTimeFrom - تاریخ و زمان شروع (فرمت: YYYY/MM/DD HH:mm)
 * @param loginTimeTo - تاریخ و زمان پایان (فرمت: YYYY/MM/DD HH:mm)
 * @returns نتیجه دریافت گزارش مصرف روزانه
 */
export async function getUserDailyUsageReport(
  username: string,
  loginTimeFrom: string,
  loginTimeTo: string,
): Promise<ServerActionResponse<UserDailyUsageReportResponse | null>> {
  try {
    const api = await callCrmApi<UserDailyUsageReportResponse>(
      "getUserDailyUsageReport",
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
      message: api.message || "گزارش مصرف روزانه کاربر یافت نشد.",
    };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "dailyUsageReport.getUserDailyUsageReport",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { username, loginTimeFrom, loginTimeTo },
    });

    if (isFetchError(error))
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );

    throw new Error("دریافت گزارش روزانه با شکست مواجه شد.");
  }
}
