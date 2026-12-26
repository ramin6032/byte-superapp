"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

export type ShowPwaMessageByUserParams = {
  intUserID: number;
  intMessageID: number;
};

export async function showPwaMessageByUser(
  params: ShowPwaMessageByUserParams,
): Promise<ServerActionResponse<null>> {
  try {
    const api = await callCrmApi<null>("showPwaMessageByUser", params);

    if (api.result === 1) {
      return { ok: true, data: api.response };
    }

    return {
      ok: false,
      message: api.message || "مشاهده پیام با شکست مواجه شد.",
    };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "showPwaMessageByUserAction.showPwaMessageByUser",
      stack: error instanceof Error ? error.stack : undefined,
      extra: params,
    });

    if (isFetchError(error))
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );

    throw new Error("مشاهده پیام با شکست مواجه شد.");
  }
}