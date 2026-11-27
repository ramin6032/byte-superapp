"use client";

import { Card } from "antd";
import { BadgeCheck, BadgePercent, BadgeX } from "lucide-react";
import type { UserDiscountCodeReportResponse } from "@/actions/discountCodeReport";
import { formatPrice } from "@/lib/persian";
import { ReportEmpty } from "../ReportFeedback";
import { formatReportNumber, reportDate, reportNumber } from "../reportUtils";

function usedDescription(details: unknown) {
  const fallback = "این کد تخفیف استفاده شده است";
  if (!Array.isArray(details) || !details[0] || typeof details[0] !== "object")
    return fallback;
  const detail = details[0] as Record<string, unknown>;
  const date = typeof detail.useDate === "string" ? detail.useDate : "";
  const order =
    typeof detail.orderNo === "string" || typeof detail.orderNo === "number"
      ? String(detail.orderNo)
      : "";
  if (!date || !order) return fallback;
  return `استفاده شده در تاریخ ${reportDate(date)} جهت شماره سفارش ${order}`;
}

function statusDescription(discount: UserDiscountCodeReportResponse) {
  if (discount.expireStatus === "used")
    return usedDescription(discount.usedDetails);
  if (discount.expireStatus === "expired")
    return `منقضی شده در تاریخ ${reportDate(discount.expireDate)}`;
  if (discount.expireStatus === "active")
    return `فرصت استفاده تا تاریخ ${reportDate(discount.expireDate)}`;
  return "";
}

export default function DiscountCodesReportTable({
  data,
}: {
  data: UserDiscountCodeReportResponse[];
}) {
  if (!data.length) return <ReportEmpty />;

  return (
    <div className="grid grid-cols-1 gap-3 xl:grid-cols-2 md:overflow-y-auto md:max-h-[396px]">
      {data.map((discount, index) => (
        <Card
          key={`${discount.discountCode}-${discount.createDate}-${index}`}
          size="small"
        >
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span className="shrink-0" aria-hidden>
                {discount.expireStatus === "used" ? (
                  <BadgeCheck
                    size={28}
                    strokeWidth={1.5}
                    className="text-green-600"
                  />
                ) : discount.expireStatus === "expired" ? (
                  <BadgeX
                    size={28}
                    strokeWidth={1.5}
                    className="text-red-500"
                  />
                ) : (
                  <BadgePercent
                    size={28}
                    strokeWidth={1.5}
                    className="text-blue-600"
                  />
                )}
              </span>
              <div className="flex min-w-0 flex-col gap-1">
                <p className="text-sm font-medium">
                  {reportNumber(discount.discountPercent) > 0
                    ? `کد تخفیف ${formatReportNumber(discount.discountPercent)} درصدی`
                    : `کد تخفیف ${formatPrice(Math.round(reportNumber(discount.discountAmount) / 10))}`}
                </p>
                <p className="text-xs text-slate-500">
                  {discount.discountTitle}
                </p>
              </div>
            </div>
            {discount.discountCode && (
              <p
                dir="ltr"
                className="break-all text-center font-mono font-medium"
              >
                {discount.discountCode}
              </p>
            )}
            <div className="grid grid-cols-2 divide-x  divide-slate-200 text-center text-xs">
              <div className="flex flex-col gap-1 px-2">
                <span className="text-slate-500">حداقل خرید</span>
                <span>
                  {formatPrice(
                    Math.round(reportNumber(discount.minPrice) / 10),
                  )}
                </span>
              </div>
              <div className="flex flex-col gap-1 px-2">
                <span className="text-slate-500">حداکثر تخفیف</span>
                <span>
                  {formatPrice(
                    Math.round(reportNumber(discount.maxOffer) / 10),
                  )}
                </span>
              </div>
            </div>
            <p className="border-t border-dashed border-slate-200 pt-3 text-xs leading-6 text-slate-500">
              {statusDescription(discount)}
            </p>
          </div>
        </Card>
      ))}
    </div>
  );
}
