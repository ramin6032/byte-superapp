"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

/**
 * پاسخ درخواست اطلاعات IP ثابت کاربر (getUserStaticIpInfo).
 */
export type UserStaticIpInfoResponse = {
  hasStaticIp: boolean;
  staticIpAddress?: string | null;
  staticIpStartDate?: string | null;
  staticIpEndDate?: string | null;
  hasStaticIpClass?: boolean;
  staticIpClass?: string | null;
  hasReserveStaticIp: boolean;
  staticIpRemindDays: number;
  totalStaticIpDays: number;
  reserveSparklerStatus: boolean;
};

/**
 * دریافت اطلاعات IP ثابت کاربر.
 *
 * @param username - نام کاربری (netAccUsername)
 * @returns نتیجه دریافت اطلاعات IP ثابت
 */
export async function getUserStaticIpInfo(
  username: string,
): Promise<ServerActionResponse<UserStaticIpInfoResponse | null>> {
  try {
    const api = await callCrmApi<UserStaticIpInfoResponse>(
      "getUserStaticIpInfo",
      {
        username,
      },
    );

    if (api.result === 1) {
      return { ok: true, data: api.response };
    }

    return {
      ok: false,
      message: api.message || "اطلاعات IP ثابت کاربر یافت نشد.",
    };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "staticIpInfo.getUserStaticIpInfo",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { username },
    });

    if (isFetchError(error))
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );

    throw new Error("دریافت اطلاعات آی پی ثابت با شکست مواجه شد.");
  }
}
