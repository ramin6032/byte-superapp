"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";


/** ورود از طریق آدرس IP (loginByIpAddress). */
export async function loginByIpAddress(
  ipAddress: string,
): Promise<ServerActionResponse<unknown>> {
  if (typeof ipAddress !== "string" || !ipAddress.trim()) return { ok: false, message: "آدرس IP معتبر نیست." };
  try {
    const api = await callCrmApi<unknown>("loginByIpAddress", { ipAddress });
    if (api.result === 1) {
      return { ok: true, data: api.response };
    }
    return { ok: false, message: api.message || "ورود از طریق آدرس IP با شکست مواجه شد." };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "loginByIpAction.loginByIpAddress",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { ipAddress },
    });
    if (isFetchError(error)) {
      throw new Error("ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.");
    }
    throw new Error("ورود از طریق آدرس IP با شکست مواجه شد.");
  }
}
