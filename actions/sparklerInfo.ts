"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

/**
 * پاسخ درخواست اطلاعات فشفشه کاربر (getUserSparklerInfo).
 */
export type UserSparklerInfoResponse = {
  activeSparklerStatus: boolean;
  activeSparkler: unknown;
  waitingSparklerStatus: boolean;
  waitingSparkler: unknown;
  reserveSparklerStatus: boolean;
  reserveSparkler: Array<{
    sparklerID: string;
    memberSparklerID: string;
    sparklerName: string;
    sparklerValidityTime: string;
    sparklerTotalDays: string | null;
    sparklerExpirationDate: string;
    sparklerTraffic: number;
  }>;
};

/**
 * دریافت اطلاعات فشفشه کاربر.
 *
 * @param username - نام کاربری (netAccUsername)
 * @param serviceType - نوع سرویس (مثلاً wirelessPishgaman)
 * @param intUserID - شناسه عددی کاربر
 * @returns نتیجه دریافت اطلاعات فشفشه
 */
export async function getUserSparklerInfo(
  username: string,
  serviceType: string,
  intUserID: string,
): Promise<ServerActionResponse<UserSparklerInfoResponse | null>> {
  try {
    const api = await callCrmApi<UserSparklerInfoResponse>(
      "getUserSparklerInfo",
      {
        username,
        serviceType,
        intUserID,
      },
    );

    if (api.result === 1) {
      return { ok: true, data: api.response };
    }

    return {
      ok: false,
      message: api.message || "اطلاعات فشفشه کاربر یافت نشد.",
    };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "sparklerInfo.getUserSparklerInfo",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { username, serviceType, intUserID },
    });

    if (isFetchError(error))
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );

    throw new Error("دریافت اطلاعات فشفشه کاربر با شکست مواجه شد.");
  }
}
