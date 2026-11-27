import type { CreateCustomerTicketRequestPayload } from "@/actions/customerTicketAction";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import { saleRequestKey, saleUnitKey, supportRequestKey, supportUnitKey } from "@/lib/constants";
import { toEnglishDigits } from "@/lib/persian";

export type RequestKind = "support" | "sale" | "collect" | "invoice";
export type RequestValues = { subjectID: string; description?: string; orderNo?: string };
export type RequestProps = { user?: UserInfoResponse | null };

export const requestConfig = {
  support: {
    unit: supportUnitKey,
    departmentID: supportRequestKey,
    descriptionLabel: "توضیحات",
    placeholder: "لطفا مشکل خود را شرح دهید",
    hint: "",
  },
  sale: {
    unit: saleUnitKey,
    departmentID: saleRequestKey,
    descriptionLabel: "توضیحات",
    placeholder: "لطفا درخواست خود را شرح دهید",
    hint: "",
  },
  collect: {
    unit: saleUnitKey,
    departmentID: saleRequestKey,
    descriptionLabel: "علت جمع‌آوری",
    placeholder: "لطفا علت جمع‌آوری سرویس خود را شرح دهید",
    hint: "درخواست جمع‌آوری سرویس برای بررسی به واحد فروش ارسال می‌شود.",
  },
  invoice: {
    unit: saleUnitKey,
    departmentID: saleRequestKey,
    descriptionLabel: "توضیحات تکمیلی",
    placeholder: "توضیحات مربوط به فاکتور را وارد کنید",
    hint: "برای پیگیری فاکتور، شماره سفارش خود را به واحد فروش ارسال کنید.",
  },
} satisfies Record<RequestKind, {
  unit: number;
  departmentID: number;
  descriptionLabel: string;
  placeholder: string;
  hint: string;
}>;

export function buildRequestPayload(
  kind: RequestKind,
  user: UserInfoResponse,
  username: string,
  values: RequestValues,
): CreateCustomerTicketRequestPayload {
  const subject = String(values.subjectID ?? "").trim();
  const description = values.description?.trim() ?? "";
  const orderNo = toEnglishDigits(values.orderNo ?? "").trim();
  const intUserID = String(user.intUserID ?? "").trim();
  if (!intUserID || !username.trim() || !user.serviceType || !subject) {
    throw new Error("اطلاعات اشتراک یا عنوان درخواست معتبر نیست.");
  }
  if (kind === "invoice" ? !orderNo : !description) {
    throw new Error(kind === "invoice" ? "شماره سفارش را وارد کنید." : "توضیحات درخواست را وارد کنید.");
  }

  const details = kind === "invoice"
    ? [`درخواست فاکتور برای شماره سفارش ${orderNo}`, description].filter(Boolean).join("\n")
    : kind === "collect"
      ? `درخواست جمع‌آوری سرویس\n${description}`
      : description;

  return {
    departmentID: requestConfig[kind].departmentID,
    intUserID,
    username: username.trim(),
    email: "",
    callSubject: subject,
    serviceType: user.serviceType,
    problemreviewResultdetails: details,
  };
}
