import type { UserInfoResponse } from "@/actions/userInfoAction";
import type { AppliedDiscount, PackagePayment } from "./paymentTypes";

function money(value: number) {
  if (!Number.isFinite(value) || value < 0 || !Number.isSafeInteger(Math.trunc(value))) {
    throw new Error("مبلغ پرداخت معتبر نیست.");
  }
  return Math.trunc(value);
}

function tax(amount: number, rate: number) {
  if (!Number.isFinite(rate) || rate < 0 || rate > 1) throw new Error("نرخ مالیات معتبر نیست.");
  const match = String(rate).match(/^(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i);
  if (!match) throw new Error("نرخ مالیات معتبر نیست.");
  const decimals = (match[2]?.length ?? 0) - Number(match[3] ?? 0);
  const digits = BigInt(match[1] + (match[2] ?? ""));
  const numerator = decimals < 0 ? digits * BigInt(10) ** BigInt(-decimals) : digits;
  const denominator = decimals > 0 ? BigInt(10) ** BigInt(decimals) : BigInt(1);
  return Number(BigInt(amount) * numerator / denominator);
}

export function paymentTotals({ price, discountPrice = 0, smsPrice = 0, vatRate }: {
  price: number;
  discountPrice?: number;
  smsPrice?: number;
  vatRate: number;
}) {
  const servicePrice = money(price);
  const discount = money(discountPrice);
  const sms = money(smsPrice);
  if (discount > servicePrice) throw new Error("مبلغ تخفیف از قیمت بسته بیشتر است.");
  const subtotal = money(servicePrice - discount + sms);
  const vat = tax(subtotal, vatRate);
  return {
    servicePrice,
    discountPrice: discount,
    smsPrice: sms,
    subtotal,
    vatAmount: vat,
    paymentAmount: money(subtotal + vat),
    discountWithVat: money(discount + tax(discount, vatRate)),
  };
}

export function buildPaymentPayload({ user, username, payment, totals, discount, sendSms, vatRate }: {
  user: UserInfoResponse;
  username: string;
  payment: PackagePayment;
  totals: ReturnType<typeof paymentTotals>;
  discount: AppliedDiscount | null;
  sendSms: boolean;
  vatRate: number;
}) {
  return {
    operation: payment.operation,
    intUserID: user.intUserID,
    requestIpTime: payment.requestIpTime ?? "",
    discountCode: discount?.code ?? "",
    packageID: payment.packageID ?? "",
    changeType: payment.changeType ?? "",
    newServiceSpeed: payment.newServiceSpeed ?? "",
    bankName: "mellat",
    paymentAmount: totals.paymentAmount,
    sendSmsPrice: totals.smsPrice,
    isActiveSendSms: sendSms,
    servicePrice: totals.servicePrice,
    serviceType: user.serviceType,
    discountPrice: totals.discountWithVat,
    discountCodePrice: totals.discountPrice,
    currentServiceID: user.serviceTypeID,
    discountCodeID: discount?.discountCodeID ?? "",
    discountTblID: discount?.discountTblID ?? "",
    username: user.netAccUsername || username,
    password: user.netAccPassword || "",
    loyalityDiscountID: "",
    loyalityDiscountPrice: 0,
    companyCell: user.companyCell || "",
    companyEconomicalNum: user.companyEconomicalNum || "",
    companyNationalID: user.companyNationalID || "",
    realPrice: totals.servicePrice,
    totalVatAmount: totals.vatAmount,
    vatAmountVar: vatRate,
  };
}

export function encryptPaymentPayload(payload: unknown, encrypt: (chunk: string) => string | false, maxBytes = 110) {
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 4) throw new Error("کلید پرداخت معتبر نیست.");
  const encoder = new TextEncoder();
  const serialized = JSON.stringify(payload);
  if (serialized === undefined) throw new Error("اطلاعات پرداخت معتبر نیست.");
  const chunks: string[] = [];
  let chunk = "";
  let bytes = 0;
  for (const character of serialized) {
    const length = encoder.encode(character).length;
    if (bytes + length > maxBytes) {
      chunks.push(chunk);
      chunk = "";
      bytes = 0;
    }
    chunk += character;
    bytes += length;
  }
  if (chunk) chunks.push(chunk);
  return chunks.map((value) => {
    const encrypted = encrypt(value);
    if (!encrypted) throw new Error("آماده‌سازی پرداخت ناموفق بود. لطفاً دوباره تلاش کنید.");
    return encrypted;
  }).join("&&|,|&&");
}
