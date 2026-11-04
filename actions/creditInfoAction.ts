"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

/**
 * پاسخ درخواست اطلاعات ترافیک کاربر (getUserCreditInfo).
 */
export type UserCreditInfoResponse = {
  credit: number;
  deposit: number;
  sparklerTotalTraffic: string;
  sparklerStartDate: string;
  sparklerEndDate: string;
  sparklerRemaindCredit: number;
};

/**
 * دریافت اطلاعات ترافیک کاربر بر اساس نام کاربری.
 *
 * @param username - نام کاربری (netAccUsername)
 * @returns نتیجه دریافت اطلاعات ترافیک
 */
export async function getUserCreditInfo(
  username: string,
): Promise<ServerActionResponse<UserCreditInfoResponse | null> | undefined> {
  try {
    const api = await callCrmApi<UserCreditInfoResponse>("getUserCreditInfo", {
      username,
    });

    if (api.result === 1) {
      return { ok: true, data: api.response };
    }

    return {
      ok: false,
      message: api.message || "اطلاعات ترافیک کاربر یافت نشد.",
    };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "creditInfo.getUserCreditInfo",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { username },
    });

    if (isFetchError(error))
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );

    throw new Error("دریافت اعتبار کاربر با شکست مواجه شد.");
  }
}
