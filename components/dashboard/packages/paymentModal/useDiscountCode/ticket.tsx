"use client";

import { Button } from "antd";
import { packageMeasure, packageNumber, packagePrice, packageText, type PackageRecord } from "../../packageUtils";

export default function Ticket({ code, onApply, disabled, loading }: {
  code: PackageRecord;
  onApply: (code: string) => void;
  disabled: boolean;
  loading: boolean;
}) {
  const value = packageText(code.discountCode, packageText(code.code, ""));
  const percent = packageNumber(code.discountPercent);
  return (
    <article className="space-y-3 rounded-xl border border-[#D8E5F8] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <bdi className="text-sm font-semibold text-[#0C6FFF]">{value}</bdi>
        <span className="text-sm">{percent ? packageMeasure(percent, "درصد تخفیف") : packagePrice(code.discountAmount)}</span>
      </div>
      <p className="text-xs text-[#52759F]">انقضا: <bdi>{packageText(code.expireDate, "بدون محدودیت")}</bdi></p>
      <Button block size="small" disabled={disabled || !value} loading={loading} onClick={() => onApply(value)}>
        اعتبارسنجی و انتخاب
      </Button>
    </article>
  );
}
