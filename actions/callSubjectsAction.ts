"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

export type CallSubjectResponse = {
  ID: string | number;
  callSubject: string;
};

/** دریافت عناوین درخواست‌های پشتیبانی یا فروش (getAllCallSubject). */
export async function getAllCallSubject(
  serviceType: string,
  unit: number,
): Promise<ServerActionResponse<CallSubjectResponse[] | null>> {
  try {
    const api = await callCrmApi<CallSubjectResponse[] | null>("getAllCallSubject", { serviceType, unit });
    if (api.result === 1) {
      return { ok: true, data: api.response };
    }
    return { ok: false, message: api.message || "دریافت عناوین درخواست‌ها با شکست مواجه شد." };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "callSubjectsAction.getAllCallSubject",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { serviceType, unit },
    });
    if (isFetchError(error)) {
      throw new Error("ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.");
    }
    throw new Error("دریافت عناوین درخواست‌ها با شکست مواجه شد.");
  }
}
