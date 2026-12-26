"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

/**
 * پاسخ درخواست بسته‌های ترافیک فعال کاربر (getActiveTrafficPackages).
 */
export type ActiveTrafficPackageResponse = {
  ID: string;
  packageType: string;
  extraGigTitle: string;
  extraGigAmount: string;
  extraGigPriceAmount: string;
  buyLimitation: string | null;
  isForDesktop: string;
  isForMobile: string;
  isForFestival: string;
  isActiveDiscountCode: string;
  freeGigAmount: number;
  wirelessAntennasID: string;
  wirelessComplexesID: string;
  showPrice: string;
  forServiceCategories: string;
  justForApp: boolean;
  packageLimitation: boolean;
};

export type GetActiveTrafficPackagesParams = {
  serviceType: string;
  intUserID: string;
  providerID: string;
};

/**
 * دریافت بسته‌های ترافیک فعال برای کاربر.
 *
 * @param params - پارامترهای درخواست بسته‌های ترافیک
 * @returns نتیجه دریافت بسته‌های ترافیک
 */
export async function getActiveTrafficPackages(
  params: GetActiveTrafficPackagesParams,
): Promise<ServerActionResponse<ActiveTrafficPackageResponse[] | null>> {
  try {
    const api = await callCrmApi<ActiveTrafficPackageResponse[]>(
      "getActiveTrafficPackages",
      {
        serviceType: params.serviceType,
        intUserID: params.intUserID,
        providerID: params.providerID,
      },
    );

    if (api.result === 1) {
      return { ok: true, data: api.response };
    }

    return {
      ok: false,
      message: api.message || "بسته ترافیک فعالی یافت نشد.",
    };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "trafficPackages.getActiveTrafficPackages",
      stack: error instanceof Error ? error.stack : undefined,
      extra: params,
    });

    if (isFetchError(error))
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );

    throw new Error("دریافت لیست خرید ترافیک با شکست مواجه شد.");
  }
}
