"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

export type SystemVariablesResponse = {
  is_kabiseh: boolean;
  georgianServerCurrentDate: string;
  jalaliServerCurrentDate: string;
  companyEconomicCode: number;
  isAdslRenewServiceFestival: boolean;
  isAdslTrafficFestival: boolean;
  isWirelessRenewServiceFestival: boolean;
  isWirelessTrafficFestival: boolean;
  isAdslSparklerFestival: boolean;
  isWirelessSparklerFestival: boolean;
  disableCustomerOperation: boolean;
  accVatAmount: number;
  sendSmsPerMonthPrice: number;
};

export async function getSystemVariables(): Promise<
  ServerActionResponse<SystemVariablesResponse | null> | undefined
> {
  try {
    const api = await callCrmApi<SystemVariablesResponse>("getSystemVariables", {});

    if (api.result === 1) {
      return { ok: true, data: api.response };
    }

    return {
      ok: false,
      message: api.message || "اطلاعات سیستم یافت نشد.",
    };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "systemVariables.getSystemVariables",
      stack: error instanceof Error ? error.stack : undefined,
    });

    if (isFetchError(error))
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );

    throw new Error("دریافت اطلاعات سیستم با خطا مواجه شد.");
  }
}
