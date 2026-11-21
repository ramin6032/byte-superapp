"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

export type ActivateReserveSparklerPayload = {
  memberSparklerID: number;
};

export async function activateReserveSparkler(
  payload: ActivateReserveSparklerPayload,
): Promise<ServerActionResponse<unknown>> {
  if (!payload || !Number.isSafeInteger(payload.memberSparklerID) || payload.memberSparklerID <= 0) {
    return { ok: false, message: "فشفشه رزرو معتبر نیست." };
  }

  try {
    const api = await callCrmApi("activateReserveSparkler", { memberSparklerID: payload.memberSparklerID });
    if (api.result === 1) return { ok: true, data: api.response };
    return { ok: false, message: api.message || "فعالسازی فشفشه رزرو با شکست مواجه شد." };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "activateReserveSparklerAction.activateReserveSparkler",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { ...payload },
    });
    if (isFetchError(error)) {
      throw new Error("ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.");
    }
    throw new Error("فعالسازی فشفشه رزرو با شکست مواجه شد.");
  }
}
