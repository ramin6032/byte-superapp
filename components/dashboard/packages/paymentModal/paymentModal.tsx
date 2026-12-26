"use client";

import { useRef, useState } from "react";
import { Alert, Button, Modal, Spin, Switch } from "antd";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import { useServerInfo } from "@/hooks/useServerInfo";
import { PackageError } from "../PackageFeedback";
import { packageNumber, packagePrice, type PackageView } from "../packageUtils";
import type { AppliedDiscount, PackagePayment } from "./paymentTypes";
import {
  buildPaymentPayload,
  encryptPaymentPayload,
  paymentTotals,
} from "./paymentUtils";
import UseDiscountCode from "./useDiscountCode/useDiscountCode";

export default function PaymentModal({
  user,
  username,
  item,
  payment,
  onClose,
}: {
  user: UserInfoResponse;
  username: string;
  item: PackageView;
  payment: PackagePayment;
  onClose: () => void;
}) {
  const serverInfo = useServerInfo();
  const variables = serverInfo.data?.ok ? serverInfo.data.data : undefined;
  const [discount, setDiscount] = useState<AppliedDiscount | null>(null);
  const [sendSms, setSendSms] = useState(true);
  const [validatingDiscount, setValidatingDiscount] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const dataRef = useRef<HTMLInputElement>(null);
  const gateway = process.env.NEXT_PUBLIC_ONLINE_SHOP_URL ?? "";
  const publicKey = process.env.NEXT_PUBLIC_PAYMENT_MODAL_PUBLIC_KEY ?? "";
  const vatRate = packageNumber(variables?.accVatAmount);
  const monthlySmsPrice = packageNumber(variables?.sendSmsPerMonthPrice);
  const smsMonths = payment.validityTime ?? 0;
  const smsPrice =
    sendSms && smsMonths > 0 && monthlySmsPrice !== null
      ? Math.trunc(smsMonths) * monthlySmsPrice
      : 0;

  let totals: ReturnType<typeof paymentTotals> | undefined;
  let totalsError = "";
  if (
    item.price !== null &&
    vatRate !== null &&
    (!sendSms || !smsMonths || monthlySmsPrice !== null)
  ) {
    try {
      totals = paymentTotals({
        price: item.price,
        discountPrice: discount?.discountPrice,
        smsPrice,
        vatRate,
      });
    } catch (error) {
      totalsError =
        error instanceof Error ? error.message : "مبلغ پرداخت معتبر نیست.";
    }
  }
  const locked = Boolean(
    variables?.disableCustomerOperation ||
    payment.disabled ||
    (user.isExpired && payment.kind !== "service"),
  );
  const canPay = Boolean(
    totals &&
    gateway &&
    publicKey &&
    user.intUserID &&
    user.serviceTypeID &&
    !locked &&
    !validatingDiscount &&
    !submitting,
  );

  async function confirmPayment() {
    if (!canPay || !totals || vatRate === null) return;
    setSubmitting(true);
    setError("");
    if (process.env.NODE_ENV === "development") {
      setError("پرداخت در محیط توسعه ارسال نمی‌شود.");
      setSubmitting(false);
      return;
    }
    try {
      const url = new URL(gateway);
      if (url.protocol !== "https:" && url.protocol !== "http:")
        throw new Error("درگاه پرداخت معتبر نیست.");
      const { JSEncrypt } = await import("jsencrypt");
      const encryptor = new JSEncrypt({ log: false });
      encryptor.setPublicKey(publicKey.replaceAll("\\n", "\n"));
      try {
        encryptor.getPublicKey();
      } catch {
        throw new Error("درگاه پرداخت در دسترس نیست.");
      }
      const payload = buildPaymentPayload({
        user,
        username,
        payment,
        totals,
        discount,
        sendSms,
        vatRate,
      });
      const encrypted = encryptPaymentPayload(payload, (chunk) =>
        encryptor.encrypt(chunk),
      );
      if (!formRef.current || !dataRef.current)
        throw new Error("آماده‌سازی پرداخت ناموفق بود.");
      dataRef.current.value = encrypted;
      formRef.current.action = url.href;
      formRef.current.submit();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "آماده‌سازی پرداخت ناموفق بود.",
      );
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open
      title="تأیید خرید"
      centered
      width={420}
      footer={null}
      destroyOnHidden
      closable={!submitting}
      mask={{ closable: !submitting }}
      onCancel={() => {
        if (!submitting) onClose();
      }}
    >
      <div className="space-y-3" dir="rtl">
        <p className="rounded-xl border border-dashed border-[#B6D4FE] bg-[#EAF2FF] p-3 text-center text-sm font-medium text-[#0C6FFF]">
          {item.title}
        </p>
        <p className="flex justify-between gap-2 text-xs text-[#52759F]">
          شناسه اشتراک <bdi>{username}</bdi>
        </p>
        {serverInfo.isPending ? (
          <div
            className="flex min-h-28 items-center justify-center"
            role="status"
            aria-label="در حال محاسبه مبلغ پرداخت"
          >
            <Spin />
          </div>
        ) : serverInfo.error || !variables ? (
          <PackageError
            message={serverInfo.error || "اطلاعات پرداخت در دسترس نیست."}
            onRetry={() => {
              void serverInfo.refetch();
            }}
          />
        ) : (
          <>
            <dl className="space-y-3 rounded-xl bg-[#F3F7FE] p-3 text-sm">
              <div className="flex justify-between gap-2">
                <dt>قیمت بسته</dt>
                <dd>
                  <bdi>{packagePrice(totals?.servicePrice ?? item.price)}</bdi>
                </dd>
              </div>
              {smsMonths > 0 && monthlySmsPrice ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <dt>
                    اطلاع‌رسانی پیامکی{" "}
                    <Switch
                      size="small"
                      checked={sendSms}
                      onChange={() => setSendSms(!sendSms)}
                      disabled={submitting}
                      aria-label="اطلاع‌رسانی پیامکی"
                    />
                  </dt>
                  <dd>
                    <bdi>{packagePrice(smsPrice)}</bdi>
                  </dd>
                </div>
              ) : null}
              {discount && (
                <div className="flex justify-between gap-2">
                  <dt>تخفیف</dt>
                  <dd>
                    <bdi>{packagePrice(discount.discountPrice)}</bdi>
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <dt>مالیات بر ارزش افزوده</dt>
                <dd>
                  <bdi>{packagePrice(totals?.vatAmount)}</bdi>
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-t border-[#D8E5F8] pt-3 font-semibold">
                <dt>قابل پرداخت</dt>
                <dd>
                  <bdi>{packagePrice(totals?.paymentAmount)}</bdi>
                </dd>
              </div>
            </dl>
            {payment.discountCodeStatus &&
              payment.packageID &&
              payment.masterWorkflowID &&
              totals && (
                <UseDiscountCode
                  user={user}
                  username={username}
                  payment={payment}
                  price={totals.servicePrice}
                  value={discount}
                  onChange={setDiscount}
                  onPendingChange={setValidatingDiscount}
                  disabled={submitting || locked}
                />
              )}
            {locked && (
              <Alert
                type="warning"
                showIcon
                description="در حال حاضر خرید این بسته امکان‌پذیر نیست."
              />
            )}
            {(!gateway || !publicKey) && (
              <Alert
                type="info"
                showIcon
                description="پرداخت آنلاین در حال حاضر در دسترس نیست."
              />
            )}
            {(error || totalsError) && (
              <Alert type="error" showIcon description={error || totalsError} />
            )}
            <Button
              block
              type="primary"
              size="large"
              loading={submitting}
              disabled={!canPay}
              onClick={() => {
                void confirmPayment();
              }}
            >
              تأیید نهایی و پرداخت
            </Button>
          </>
        )}
        <Button block size="large" disabled={submitting} onClick={onClose}>
          انصراف
        </Button>
        <form hidden method="post" ref={formRef}>
          <input type="hidden" name="data" defaultValue="" ref={dataRef} />
        </form>
      </div>
    </Modal>
  );
}
