"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

export type LoyaltyDiscountInfo = {
  ID: number;
  title: string;
  remaindedDays: string;
  discountPercent: string;
  maxOffer: string;
  saleType: string;
  useType: string;
  packageCategories: string;
  salePackages: string;
  discountCodeIsAllowed: number;
  saleTypeName: string;
};

export type LoyaltyDiscountInfoParams = {
  nationalCode: string;
  netAccUsername?: string;
  serviceType?: string;
  intUserID?: number;
};

export async function getUserLoyalityDiscountInfo(
  params: LoyaltyDiscountInfoParams,
): Promise<ServerActionResponse<LoyaltyDiscountInfo[] | null>> {
  try {
    const api = await callCrmApi<LoyaltyDiscountInfo[] | null>(
      "getUserLoyalityDiscountInfo",
      {
        nationalCode: params.nationalCode,
        ...(params.netAccUsername
          ? { netAccUsername: params.netAccUsername }
          : {}),
        ...(params.serviceType ? { serviceType: params.serviceType } : {}),
        ...(params.intUserID !== undefined
          ? { intUserID: params.intUserID }
          : {}),
      },
    );

    if (api.result === 1) {
      return { ok: true, data: api.response };
    }

    return {
      ok: false,
      message: api.message || "اطلاعات تخفیف لحظه ای یافت نشد.",
    };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "loyaltyDiscountAction.getUserLoyalityDiscountInfo",
      stack: error instanceof Error ? error.stack : undefined,
      extra: params,
    });

    if (isFetchError(error))
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );

    throw new Error("دریافت اطلاعات تخفیف لحظه ای با شکست مواجه شد.");
  }
}