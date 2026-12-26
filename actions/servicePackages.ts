"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

export type PackageRecord = {
  ID: string;
  packageType: string;
  title: string;
  bandWidth: string;
  validityTime: string;
  traffic: string;
  serviceGroup: string;
  price: string;
  wirelessAntennasID: string;
  wirelessComplexesID: string;
  serviceCategory: string;
  serviceStatus: string;
  useType: string;
  additionalServices: string;
  additionalServicesDesc: string;
  isForDesktop: "on" | "";
  isForMobile: "on" | "";
  isActiveDiscountCode: "on" | "";
  showPrice: string;
  hasFUP: string;
  justForApp: boolean;
  tciCentersID: string;
  saleInfo: string;
  isOffer: boolean;
  isForUserExpire: boolean;
  offerPriority: number;
  isForFestival: string | boolean;
  extraGigAmount?: string;
  extraGigTitle?: string;
  extraGigPriceAmount?: string;
  freeGigAmount?: string;
  buyLimitation?: string;
  packageLimitation?: string;
  discountCode?: string;
  code?: string;
  discountPrice?: string;
  discountCodeID?: string;
  discountTblID?: string;
  minPrice?: string;
};

export type ActiveServicePackageResponse = PackageRecord[];

/** دریافت بسته‌های سرویس فعال (getActiveServicePackages). */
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
      source: "servicePackages.getActiveServicePackages",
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

/** دریافت بسته‌های پیشنهادی (getActiveServicePackages). */
export async function getUserOpinionService(
  intUserId: number,
  serviceType: string,
  providerID: string,
): Promise<ServerActionResponse<PackageRecord[] | null>> {
  try {
    const api = await callCrmApi<PackageRecord[] | null>(
      "getUserOpinionService",
      { intUserID: intUserId, serviceType, providerID },
    );
    if (api.result === 1) {
      return {
        ok: true,
        data: api.response
          ? api.response.map((item, index) => ({
              ...item,
              isOffer: true,
              offerPriority: index + 1,
            }))
          : null,
      };
    }
    return {
      ok: false,
      message:
        api.message || "دریافت بسته‌های سرویس پیشنهادی با شکست مواجه شد.",
    };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "servicePackages.getActiveServicePackages",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { intUserId, serviceType, providerID },
    });
    if (isFetchError(error)) {
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );
    }
    throw new Error("دریافت بسته‌های سرویس پیشنهادی با شکست مواجه شد.");
  }
}

/** دریافت بسته‌های ویژه برای مشترکین منقضی (getActiveServicePackagesForExpireUsers). */
export async function getActiveServicePackagesForExpireUsers(
  intUserId: number,
  serviceType: string,
  providerID: string,
): Promise<ServerActionResponse<PackageRecord[] | null>> {
  try {
    const api = await callCrmApi<PackageRecord[] | null>(
      "getActiveServicePackagesForExpireUsers",
      { intUserID: intUserId, serviceType, providerID },
    );
    if (api.result === 1) {
      return {
        ok: true,
        data: api.response
          ? api.response.map((item, index) => ({
              ...item,
              isForUserExpire: true,
              isOffer: true,
              offerPriority: index + 10,
            }))
          : null,
      };
    }
    return {
      ok: false,
      message: api.message || "دریافت بسته‌های مشترکین منقضی با شکست مواجه شد.",
    };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "servicePackages.getActiveServicePackages",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { intUserId, serviceType, providerID },
    });
    if (isFetchError(error)) {
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );
    }
    throw new Error("دریافت بسته‌های مشترکین منقضی با شکست مواجه شد.");
  }
}
