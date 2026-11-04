"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

/**
 * پاسخ درخواست گزارش جزئیات فشفشه کاربر (getUserSparklerDetailsReport).
 */
export type SparklerDetailsReportItem = {
  sparklerName: string;
  startDate: string;
  endDate: string;
  expirationDate: string;
  remaindCredit: string | null;
  status: string;
};

export type UserSparklerDetailsReportResponse = {
  hasSparklerLog: boolean;
  sparklerLogReport: SparklerDetailsReportItem[];
};

/**
 * دریافت گزارش جزئیات فشفشه کاربر.
 *
 * @param username - نام کاربری (netAccUsername)
 * @param serviceType - نوع سرویس (مثلاً wirelessPishgaman)
 * @returns نتیجه دریافت گزارش جزئیات فشفشه
 */
export async function getUserSparklerDetailsReport(
  username: string,
  serviceType: string,
): Promise<ServerActionResponse<UserSparklerDetailsReportResponse | null>> {
  try {
    const api = await callCrmApi<UserSparklerDetailsReportResponse>(
      "getUserSparklerDetailsReport",
      {
        username,
        serviceType,
      },
    );

    if (api.result === 1) {
      return { ok: true, data: api.response };
    }

    return {
      ok: false,
      message: api.message || "گزارش جزئیات فشفشه کاربر یافت نشد.",
    };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "sparklerDetailsReport.getUserSparklerDetailsReport",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { username, serviceType },
    });

    if (isFetchError(error))
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );

    throw new Error("دریافت جزئیات فشفشه با شکست مواجه شد.");
  }
}
