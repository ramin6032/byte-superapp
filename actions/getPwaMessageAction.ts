"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

export type PwaMessage = {
  ID: number;
  msgTitle: string;
  msgBody: string;
  serviceType: string;
  cityID: string;
  tciID: string;
  isClubRegistration: string | number;
  popsiteID: string;
  antennaID: string;
  visited: boolean | string;
};

export async function getPwaMessage(
  intUserID: number,
): Promise<ServerActionResponse<PwaMessage[] | null>> {
  try {
    const api = await callCrmApi<PwaMessage[] | null>("getPwaMessage", {
      intUserID,
    });

    if (api.result === 1) {
      return { ok: true, data: api.response };
    }

    return {
      ok: false,
      message: api.message || "پیام یافت نشد.",
    };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "getPwaMessageAction.getPwaMessage",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { intUserID },
    });

    if (isFetchError(error))
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );

    throw new Error("دریافت پیام‌ها با شکست مواجه شد.");
  }
}