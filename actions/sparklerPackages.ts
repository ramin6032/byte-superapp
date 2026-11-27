"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

export type ActiveSparklerPackageResponse = Record<string, unknown>;

/** دریافت بسته‌های فشفشه فعال (getActiveSparklerPackages). */
export async function getActiveSparklerPackages(
  serviceType: string,
  providerID: string,
): Promise<ServerActionResponse<ActiveSparklerPackageResponse[] | null>> {
  try {
    const api = await callCrmApi<ActiveSparklerPackageResponse[] | null>(
      "getActiveSparklerPackages",
      { serviceType, providerID },
    );
    if (api.result === 1) {
      return { ok: true, data: api.response };
    }
    return {
      ok: false,
      message: api.message || "دریافت بسته‌های فشفشه فعال با شکست مواجه شد.",
    };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "sparklerPackages.getActiveSparklerPackages",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { serviceType, providerID },
    });
    if (isFetchError(error)) {
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );
    }
    throw new Error("دریافت بسته‌های فشفشه فعال با شکست مواجه شد.");
  }
}
