"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

export type ActivateReserveServicePayload = {
  intUserID: number;
  serviceType: string;
  oldServiceTypeID: number;
  newServiceTypeID: number;
};

export async function activateReserveService(
  payload: ActivateReserveServicePayload,
): Promise<ServerActionResponse<unknown>> {
  if (
    !payload ||
    !Number.isSafeInteger(payload.intUserID) || payload.intUserID <= 0 ||
    typeof payload.serviceType !== "string" || !payload.serviceType.trim() ||
    !Number.isSafeInteger(payload.oldServiceTypeID) || payload.oldServiceTypeID < 0 ||
    !Number.isSafeInteger(payload.newServiceTypeID) || payload.newServiceTypeID < 0
  ) {
    return { ok: false, message: "اطلاعات فعالسازی سرویس رزرو معتبر نیست." };
  }

  try {
    const api = await callCrmApi("activateReserveService", {
      intUserID: payload.intUserID,
      serviceType: payload.serviceType.trim(),
      oldServiceTypeID: payload.oldServiceTypeID,
      newServiceTypeID: payload.newServiceTypeID,
    });
    if (api.result === 1) return { ok: true, data: api.response };
    return { ok: false, message: api.message || "فعالسازی سرویس رزرو با شکست مواجه شد." };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "activateReserveServiceAction.activateReserveService",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { ...payload },
    });
    if (isFetchError(error)) {
      throw new Error("ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.");
    }
    throw new Error("فعالسازی سرویس رزرو با شکست مواجه شد.");
  }
}
