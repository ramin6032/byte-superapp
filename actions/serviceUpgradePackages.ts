"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

export type ServiceUpgradeSaleInfo = {
  speed?: number | string;
  realPrice: number | string;
  totalPrice?: number | string;
  remainedMonth: number | string;
};

export type ServiceUpgradePackagesResponse = {
  saleInfo: ServiceUpgradeSaleInfo | ServiceUpgradeSaleInfo[] | null;
};

async function getUpgradePackages(
  intUserID: number,
  serviceType: string,
  changeType: 1 | 2,
): Promise<ServerActionResponse<ServiceUpgradePackagesResponse | null>> {
  try {
    const api = await callCrmApi<ServiceUpgradePackagesResponse | null>(
      "changeServiceToUp",
      { intUserID, serviceType, changeType },
    );
    return api.result === 1
      ? { ok: true, data: api.response }
      : {
          ok: false,
          message: api.message || "اطلاعات ارتقای سرویس دریافت نشد.",
        };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "serviceUpgradePackages.getUpgradePackages",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { intUserID, serviceType, changeType },
    });
    if (isFetchError(error)) {
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );
    }
    throw new Error("دریافت اطلاعات ارتقای سرویس با شکست مواجه شد.");
  }
}

export async function getFreeNightInfo(intUserID: number, serviceType: string) {
  return getUpgradePackages(intUserID, serviceType, 1);
}

export async function getBandwidthUpgradePackages(
  intUserID: number,
  serviceType: string,
) {
  return getUpgradePackages(intUserID, serviceType, 2);
}
