"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

export type ValidationDiscountCodePayload = {
  intUserID: string;
  customerService: string;
  masterWorkflowID: string;
  saleServiceTypeID: string;
  discountCode: string;
  servicePrice: string;
};

/** اعتبارسنجی کد تخفیف (validationDiscountCode). */
export async function validationDiscountCode(
  payload: ValidationDiscountCodePayload,
): Promise<ServerActionResponse<unknown>> {
  if (!payload || [payload.intUserID, payload.customerService, payload.masterWorkflowID, payload.saleServiceTypeID, payload.discountCode, payload.servicePrice].some((value) => typeof value !== "string" || !value.trim())) return { ok: false, message: "اطلاعات اعتبارسنجی کد تخفیف معتبر نیست." };
  try {
    const api = await callCrmApi<unknown>("validationDiscountCode", {
      intUserID: payload.intUserID,
      customerService: payload.customerService,
      masterWorkflowID: payload.masterWorkflowID,
      saleServiceTypeID: payload.saleServiceTypeID,
      discountCode: payload.discountCode,
      servicePrice: payload.servicePrice,
    });
    if (api.result === 1) {
      return { ok: true, data: api.response };
    }
    return { ok: false, message: api.message || "اعتبارسنجی کد تخفیف با شکست مواجه شد." };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "validationDiscountCodeAction.validationDiscountCode",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { intUserID: payload.intUserID, masterWorkflowID: payload.masterWorkflowID, saleServiceTypeID: payload.saleServiceTypeID },
    });
    if (isFetchError(error)) {
      throw new Error("ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.");
    }
    throw new Error("اعتبارسنجی کد تخفیف با شکست مواجه شد.");
  }
}
