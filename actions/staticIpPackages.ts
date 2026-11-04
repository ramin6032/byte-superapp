"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

/**
 * پاسخ درخواست بسته‌های IP ثابت فعال (getActiveStaticIpPackages).
 */
export type ActiveStaticIpPackageResponse = {
  requestIpTime: number;
  totalPrice: number;
  realPrice: number;
};

/**
 * دریافت بسته‌های IP ثابت فعال.
 *
 * @returns نتیجه دریافت بسته‌های IP ثابت
 */
export async function getActiveStaticIpPackages(): Promise<
  ServerActionResponse<ActiveStaticIpPackageResponse[] | null>
> {
  try {
    const api = await callCrmApi<ActiveStaticIpPackageResponse[]>(
      "getActiveStaticIpPackages",
    );

    if (api.result === 1) {
      return { ok: true, data: api.response };
    }

    return {
      ok: false,
      message: api.message || "بسته IP ثابت فعالی یافت نشد.",
    };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "staticIpPackages.getActiveStaticIpPackages",
      stack: error instanceof Error ? error.stack : undefined,
    });

    if (isFetchError(error))
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );

    throw new Error("دریافت لیست خرید آی پی ثابت با شکست مواجه شد.");
  }
}
