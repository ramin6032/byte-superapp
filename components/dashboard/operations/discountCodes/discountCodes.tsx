"use client";

import { Card, Empty, Typography } from "antd";
import type { ActiveDiscountCodeResponse } from "@/actions/discountCode";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import { useActiveDiscountCode } from "@/hooks/useActiveDiscountCode";
import { lang } from "@/lib/constants";
import { formatPrice, toEnglishDigits, toPersianDigits } from "@/lib/persian";
import { OperationError, OperationLoading } from "../OperationFeedback";
import { useOperationUser } from "../useOperationUser";

type DiscountCode = NonNullable<ActiveDiscountCodeResponse> & {
  discountTitle?: string;
  discountCode?: string;
  discountPercent?: string;
  maxOffer?: string;
  expireDate?: string | null;
  discountCodeForOrder?: string;
};

type Props = {
  user?: UserInfoResponse | null;
  discountCodes?: (DiscountCode | null)[];
};

function numberValue(value: string | undefined) {
  const number = Number(toEnglishDigits(value ?? "").replace(/[,٬]/g, ""));
  return Number.isFinite(number) ? number : 0;
}

function toman(value: string | undefined) {
  return formatPrice(Math.round(numberValue(value) / 10));
}

function purchaseScope(code: DiscountCode) {
  if (code.discountCodeForOrder) return code.discountCodeForOrder;
  const hasServices = [
    code.serviceTypeID,
    code.validAdslServiceTypeID,
    code.validWirelessServiceTypeID,
  ].some((values) => Array.isArray(values) && values.length > 0);
  const hasTraffic = [
    code.validAdslTrafficType,
    code.validWirelessTrafficType,
  ].some((values) => Array.isArray(values) && values.length > 0);
  return (
    [hasServices ? "خرید سرویس" : "", hasTraffic ? "خرید ترافیک" : ""]
      .filter(Boolean)
      .join(" و ") || "خرید آنلاین"
  );
}

function expirationDate(value: string | null | undefined) {
  if (value === undefined) return "مشخص نشده";
  if (!value || value.startsWith("0000/00/00")) return "بدون محدودیت";
  return toPersianDigits(value.split(/[ T]/)[0]);
}

export default function DiscountCodes({
  user: providedUser,
  discountCodes,
}: Props = {}) {
  const {
    user,
    username,
    isLoading,
    error: userError,
  } = useOperationUser(providedUser);
  const provided = discountCodes !== undefined;
  const query = useActiveDiscountCode(provided || !user ? "" : username);
  const rawCodes =
    discountCodes ?? (query.data?.ok ? (query.data.data ?? []) : []);
  const codes = rawCodes.filter((code): code is DiscountCode => code !== null);

  const error = query.error?.message;

  if (!provided && !user && isLoading) return <OperationLoading />;
  if (!provided && (!user || !username))
    return (
      <OperationError message={userError || "اطلاعات اشتراک در دسترس نیست."} />
    );
  if (!provided && query.isPending) return <OperationLoading />;
  if (!provided && error)
    return (
      <OperationError
        message={error}
        onRetry={() => {
          void query.refetch();
        }}
      />
    );
  if (!codes.length) {
    return (
      <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center">
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={lang.discountCode.emptyTitle}
        />
        <p className="text-xs leading-6 text-slate-500">
          {lang.discountCode.emptyDescription}
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-3" dir="rtl">
      {codes.map((code, index) => (
        <Card
          key={code.discountCode || `${code.discountAmount}-${index}`}
          size="small"
        >
          <div className="flex flex-col gap-3 text-center">
            <p className="text-sm font-medium">
              {code.discountTitle || "تخفیف خرید آنلاین"}
            </p>
            <p className="font-medium text-[#0C6FFF]">
              {numberValue(code.discountPercent) > 0
                ? `${toPersianDigits(numberValue(code.discountPercent))} درصد تخفیف`
                : `${toman(code.discountAmount)} تخفیف`}
            </p>
            {code.discountCode && (
              <Typography.Paragraph
                copyable={{ text: code.discountCode }}
                className="!mb-0 break-all"
                dir="ltr"
              >
                {code.discountCode}
              </Typography.Paragraph>
            )}
            <div className="flex flex-wrap justify-around gap-3 border-y border-slate-100 py-3 text-xs">
              <p>
                حداقل خرید:{" "}
                <b>
                  {numberValue(code.minPrice) > 0
                    ? toman(code.minPrice)
                    : "ندارد"}
                </b>
              </p>
              {code.maxOffer !== undefined && (
                <p>
                  حداکثر تخفیف:{" "}
                  <b>
                    {numberValue(code.maxOffer) > 0
                      ? toman(code.maxOffer)
                      : "ندارد"}
                  </b>
                </p>
              )}
            </div>
            <p className="text-xs text-slate-500">
              قابل استفاده برای {purchaseScope(code)}
            </p>
            <p className="text-xs text-slate-500">
              انقضا: {expirationDate(code.expireDate)}
            </p>
          </div>
        </Card>
      ))}
    </div>
  );
}
