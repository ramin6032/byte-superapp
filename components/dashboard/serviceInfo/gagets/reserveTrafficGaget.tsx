"use client";

import { BatteryMedium } from "lucide-react";
import { useRouter } from "next/navigation";
import Gaget, {
  numberFormat,
  numericValue,
  type CreditGagetProps,
} from "./Gaget";

export default function ReserveTrafficGaget({
  credit,
  isLoading = false,
  error,
  user,
}: CreditGagetProps) {
  const router = useRouter();
  const traffic = numericValue(credit?.deposit);
  const hasTraffic = traffic !== null && traffic > 0;
  const value =
    traffic === null
      ? "نامشخص"
      : hasTraffic
        ? numberFormat.format(Math.round(traffic / 1024))
        : "ندارد";
  return (
    <Gaget
      label="ترافیک رزرو"
      icon={BatteryMedium}
      value={value}
      unit={hasTraffic ? "GB" : undefined}
      percent={hasTraffic ? 100 : 0}
      isLoading={!credit && isLoading}
      detail={error}
      onClick={() => {
        if (!user.isExpired) router.push("/traffic");
      }}
      format={
        hasTraffic ? (
          <span className="mx-auto flex size-[50px] flex-col items-center justify-center rounded-full bg-[#E3F2FD] text-[#0D47A1]">
            <span className="text-base font-medium">{value}</span>
            <small className="text-[10px] font-normal">GB</small>
          </span>
        ) : undefined
      }
      buttonLabel="خرید ترافیک"
      disabled={user?.isExpired}
    />
  );
}
