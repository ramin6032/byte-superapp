"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

/**
 * پاسخ درخواست گزارش کدهای تخفیف کاربر (getUserDiscountCodeReport).
 */
export type UserDiscountCodeReportResponse = {
  discountTitle: string;
  discountCode: string;
  createDate: string;
  startDate: string;
  expireDate: string;
  discountPercent: string;
  discountAmount: string;
  limitNumber: string;
  maxOffer: string;
  minPrice: string;
  Counter: string;
  discountCodeDesc: string;
  serviceTypeID: string;
  discountCodeForOrder: string;
  usedDetails: unknown;
  expireStatus: string;
};

/**
 * دریافت گزارش کدهای تخفیف کاربر.
 *
 * @param username - نام کاربری (netAccUsername)
 * @returns نتیجه دریافت گزارش کدهای تخفیف
 */
export async function getUserDiscountCodeReport(
  username: string,
): Promise<ServerActionResponse<UserDiscountCodeReportResponse[] | null>> {
  try {
    const api = await callCrmApi<UserDiscountCodeReportResponse[]>(
      "getUserDiscountCodeReport",
      {
        username,
      },
    );

    if (api.result === 1) {
      return { ok: true, data: api.response };
    }

    return {
      ok: false,
      message: api.message || "گزارش کدهای تخفیف کاربر یافت نشد.",
    };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "discountCodeReport.getUserDiscountCodeReport",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { username },
    });

    if (isFetchError(error))
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );

    throw new Error("دریافت گزارش کدهای تخفیف با شکست مواجه شد.");
  }
}
