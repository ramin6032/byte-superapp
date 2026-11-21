"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";


/** بررسی تاریخ تولد کاربر (checkUserBirthDate). */
export async function checkUserBirthDate(
  intUserID: string,
): Promise<ServerActionResponse<unknown>> {
  try {
    const api = await callCrmApi<unknown>("checkUserBirthDate", { intUserID });
    if (api.result === 1) {
      return { ok: true, data: api.response };
    }
    return { ok: false, message: api.message || "بررسی تاریخ تولد کاربر با شکست مواجه شد." };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "checkUserBirthDateAction.checkUserBirthDate",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { intUserID },
    });
    if (isFetchError(error)) {
      throw new Error("ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.");
    }
    throw new Error("بررسی تاریخ تولد کاربر با شکست مواجه شد.");
  }
}
