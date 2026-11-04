"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

/**
 * پاسخ درخواست کد تخفیف فعال کاربر (getActiveDiscountCode).
 */
export type ActiveDiscountCodeResponse = {
  minPrice: string;
  serviceTypeID: Array<number | string>;
  validAdslServiceTypeID: Array<number | string>;
  validWirelessServiceTypeID: Array<number | string>;
  validAdslTrafficType: Array<number | string>;
  validWirelessTrafficType: Array<number | string>;
  discountAmount: string;
} | null;

/**
 * دریافت کد تخفیف فعال کاربر.
 *
 * @param username - نام کاربری (netAccUsername)
 * @returns نتیجه دریافت کد تخفیف فعال
 */
export async function getActiveDiscountCode(
  username: string,
): Promise<ServerActionResponse<ActiveDiscountCodeResponse[] | null>> {
  try {
    const api = await callCrmApi<ActiveDiscountCodeResponse[] | null>(
      "getActiveDiscountCode",
      {
        username,
      },
    );

    if (api.result === 1) {
      return { ok: true, data: api.response };
    }

    return {
      ok: false,
      message: api.message || "کد تخفیف فعالی یافت نشد.",
    };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "discountCode.getActiveDiscountCode",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { username },
    });

    if (isFetchError(error))
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );

    throw new Error("دریافت کدهای تخفیف با شکست مواجه شد.");
  }
}
