"use client";

import { useId, useState } from "react";
import { Alert, Button, Empty, Modal, Spin } from "antd";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import { useActiveDiscountCode } from "@/hooks/useActiveDiscountCode";
import { useValidationDiscountCode } from "@/hooks/useValidationDiscountCode";
import { PackageError } from "../../PackageFeedback";
import { packageNumber, packageRecords, packageText } from "../../packageUtils";
import {
  paymentIdentifier,
  type AppliedDiscount,
  type PackagePayment,
} from "../paymentTypes";
import Ticket from "./ticket";
import { TicketPercent } from "lucide-react";

export default function UseDiscountCode({
  user,
  username,
  payment,
  price,
  value,
  onChange,
  onPendingChange,
  disabled,
}: {
  user: UserInfoResponse;
  username: string;
  payment: PackagePayment;
  price: number;
  value: AppliedDiscount | null;
  onChange: (value: AppliedDiscount | null) => void;
  onPendingChange: (pending: boolean) => void;
  disabled: boolean;
}) {
  const fieldId = useId();
  const [code, setCode] = useState("");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const query = useActiveDiscountCode(username);
  const mutation = useValidationDiscountCode();
  const codes = packageRecords(query.data?.ok ? query.data.data : null).filter(
    (item) => packageText(item.discountCode, packageText(item.code, "")),
  );
  const queryError = query.isError ? query.error.message : undefined;

  async function applyCode(nextCode: string) {
    if (
      disabled ||
      mutation.isPending ||
      !payment.packageID ||
      !payment.masterWorkflowID ||
      !nextCode.trim()
    )
      return;
    onPendingChange(true);
    setError("");
    try {
      const result = await mutation.validate({
        intUserID: user.intUserID,
        customerService: user.serviceType,
        masterWorkflowID: payment.masterWorkflowID,
        saleServiceTypeID: payment.packageID,
        discountCode: nextCode.trim(),
        servicePrice: String(price),
      });
      const data = result.ok ? packageRecords([result.data])[0] : undefined;
      const discountPrice = packageNumber(data?.discountPrice);
      if (discountPrice === null || discountPrice > price)
        throw new Error("مبلغ کد تخفیف معتبر نیست.");
      onChange({
        code: nextCode.trim(),
        discountPrice: Math.trunc(discountPrice),
        discountCodeID: paymentIdentifier(data?.discountCodeID),
        discountTblID: paymentIdentifier(data?.discountTblID),
      });
      setCode(nextCode.trim());
      setOpen(false);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "اعتبارسنجی کد تخفیف ناموفق بود.",
      );
    } finally {
      onPendingChange(false);
    }
  }

  return (
    <div className="space-y-2">
      {value ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">
          <span>
            کد تأییدشده: <bdi>{value.code}</bdi>
          </span>
          <Button
            size="small"
            disabled={disabled}
            danger
            onClick={() => {
              onChange(null);
              setCode("");
              mutation.reset();
            }}
          >
            حذف کد
          </Button>
        </div>
      ) : (
        <>
          <label htmlFor={fieldId} className="block text-xs text-[#52759F]">
            کد تخفیف
          </label>
          <div className="flex gap-2 ">
            <input
              id={fieldId}
              dir="ltr"
              className="min-w-0 flex-1 rounded-lg border border-[#D8E5F8] px-3 text-sm"
              value={code}
              disabled={disabled || mutation.isPending}
              onChange={(event) => {
                setCode(event.target.value);
                setError("");
              }}
            />
            <Button
              disabled={disabled || !code.trim()}
              loading={mutation.isPending}
              onClick={() => {
                void applyCode(code);
              }}
            >
              اعمال
            </Button>
          </div>
          <Button
            variant="filled"
            color="geekblue"
            disabled={disabled}
            onClick={() => {
              setOpen(true);
              setError("");
            }}
            icon={<TicketPercent strokeWidth={1.2} className="-rotate-45" />}
            block
          >
            کدهای تخفیف من
          </Button>
        </>
      )}
      {error && <Alert type="error" showIcon description={error} />}
      <Modal
        open={open}
        onCancel={() => {
          if (!mutation.isPending) setOpen(false);
        }}
        title="کدهای تخفیف من"
        footer={null}
        centered
        destroyOnHidden
      >
        <div className="space-y-3" dir="rtl">
          {query.isPending ? (
            <div
              className="flex min-h-32 items-center justify-center"
              role="status"
              aria-label="در حال دریافت کدهای تخفیف"
            >
              <Spin />
            </div>
          ) : queryError ? (
            <PackageError
              message={queryError}
              onRetry={() => {
                void query.refetch();
              }}
            />
          ) : !codes.length ? (
            <>
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="کد تخفیف فعالی موجود نیست."
              />
              <p className="text-center text-blue-600 bg-blue-50 p-2 rounded-md">
                با عضویت و فعالیت در باشگاه مشتریان و کسب امتیاز لازم کد تخفیف
                دریافت کنید
              </p>
            </>
          ) : (
            codes.map((item, index) => (
              <Ticket
                key={index}
                code={item}
                disabled={
                  disabled ||
                  mutation.isPending ||
                  (packageNumber(item.minPrice) ?? 0) > price
                }
                loading={mutation.isPending}
                onApply={(selected) => {
                  void applyCode(selected);
                }}
              />
            ))
          )}
          {error && <Alert type="error" showIcon description={error} />}
        </div>
      </Modal>
    </div>
  );
}
