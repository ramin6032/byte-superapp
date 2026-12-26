"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";
import type { ActiveServicePackageResponse } from "./servicePackageTypes";

export async function getActiveServicePackages(
  intUserId: number,
  typeOfSale: string,
  serviceType: string,
  providerID: string,
): Promise<ServerActionResponse<ActiveServicePackageResponse | null>> {
  try {
    const api = await callCrmApi<ActiveServicePackageResponse | null>(
      "getActiveServicePackages",
      { intUserID: intUserId, typeOfSale, serviceType, providerID },
    );
    if (api.result === 1) {
      return { ok: true, data: api.response };
    }
    return {
      ok: false,
      message: api.message || "دریافت بسته‌های سرویس فعال با شکست مواجه شد.",
    };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "activeServicePackagesAction.getActiveServicePackages",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { intUserId, typeOfSale, serviceType, providerID },
    });
    if (isFetchError(error)) {
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );
    }
    throw new Error("دریافت بسته‌های سرویس فعال با شکست مواجه شد.");
  }
}