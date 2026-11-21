"use server";

import { callCrmApi, isFetchError, type ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

export type CreateCustomerTicketRequestPayload = {
  departmentID: number;
  intUserID: string;
  username: string;
  email: string;
  callSubject: string;
  serviceType: string;
  problemreviewResultdetails: string;
};

/** ثبت درخواست پشتیبانی یا فروش (createCustomerTicketRequest). */
export async function createCustomerTicketRequest(
  payload: CreateCustomerTicketRequestPayload,
): Promise<ServerActionResponse<unknown>> {
  if (!payload || !Number.isSafeInteger(payload.departmentID) || payload.departmentID <= 0 || typeof payload.email !== "string" || [payload.intUserID, payload.username, payload.callSubject, payload.serviceType, payload.problemreviewResultdetails].some((value) => typeof value !== "string" || !value.trim())) return { ok: false, message: "اطلاعات درخواست معتبر نیست." };
  try {
    const api = await callCrmApi<unknown>("createCustomerTicketRequest", {
      departmentID: payload.departmentID,
      intUserID: payload.intUserID,
      username: payload.username,
      email: payload.email,
      callSubject: payload.callSubject,
      serviceType: payload.serviceType,
      problemreviewResultdetails: payload.problemreviewResultdetails,
    });
    if (api.result === 1) {
      return { ok: true, data: api.response };
    }
    return { ok: false, message: api.message || "ثبت درخواست با شکست مواجه شد." };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "customerTicketAction.createCustomerTicketRequest",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { intUserID: payload.intUserID, username: payload.username, departmentID: payload.departmentID, serviceType: payload.serviceType },
    });
    if (isFetchError(error)) {
      throw new Error("ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.");
    }
    throw new Error("ثبت درخواست با شکست مواجه شد.");
  }
}
