"use client";

import { useState } from "react";
import { Alert, Badge, Empty, Progress } from "antd";
import { BatteryMedium, CalendarCheck, CalendarX, Clock3, Info } from "lucide-react";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import type { UserSparklerInfoResponse } from "@/actions/sparklerInfo";
import type { UserCreditInfoResponse } from "@/actions/creditInfoAction";
import { useUserSparklerInfo } from "@/hooks/useUserSparklerInfo";
import { numericValue, numberFormat, percentage, recordValue, textValue } from "../../serviceInfo/gagets/Gaget";
import { useOperationUser } from "../useOperationUser";
import InformationRow, { formatInformationDate } from "./InformationRow";

type SparklerInformationProps = {
  user?: UserInfoResponse | null;
  sparkler?: UserSparklerInfoResponse | null;
  credit?: UserCreditInfoResponse | null;
};

function remainingTime(date: unknown, current: Date) {
  if (typeof date !== "string" || !date.trim()) return "نامشخص";
  const end = new Date(date.trim().replace(" ", "T")).getTime();
  if (!Number.isFinite(end)) return "نامشخص";
  const minutes = Math.max(0, Math.floor((end - current.getTime()) / 60000));
  if (minutes >= 1440) return numberFormat.format(Math.floor(minutes / 1440)) + " روز دیگر";
  if (minutes >= 60) return numberFormat.format(Math.floor(minutes / 60)) + " ساعت دیگر";
  return numberFormat.format(minutes) + " دقیقه دیگر";
}

export default function SparklerInformation({ user: providedUser, sparkler: providedSparkler, credit }: SparklerInformationProps = {}) {
  const [currentTime] = useState(() => new Date());
  const { user, username, isLoading: isUserLoading, error: userError } = useOperationUser(providedUser);
  const query = useUserSparklerInfo(user ? username : "", user?.serviceType || "", user?.intUserID || "");
  const sparkler = (query.data?.ok ? query.data.data : undefined) ?? providedSparkler;
  const error = query.isError ? query.error.message : query.data && !query.data.ok ? query.data.message : userError;
  const hasActive = sparkler?.activeSparklerStatus ?? user?.sparklerStatus;

  if (!sparkler && !user && (isUserLoading || query.isLoading)) {
    return <p role="status" className="p-3 text-center text-xs text-[#52759F]">دریافت اطلاعات...</p>;
  }
  if (!sparkler && error) {
    return <Alert type="error" description={error} showIcon icon={<Info size={18} />} />;
  }
  if (!hasActive) {
    return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="در حال حاضر فشفشه فعال وجود ندارد" />;
  }

  const active = recordValue(sparkler?.activeSparkler ?? user?.activeSparkler);
  const remaining = numericValue(active?.sparklerRemaindCredit ?? credit?.sparklerRemaindCredit);
  const total = numericValue(active?.sparklerTraffic ?? credit?.sparklerTotalTraffic);
  const days = numericValue(active?.remindSparklerDays);
  const reserves = sparkler?.reserveSparkler ?? user?.reserveSparkler ?? [];

  return (
    <div dir="rtl" className="relative z-10 mt-1 space-y-4">
      <h3 className="text-sm font-medium text-[#1976D2]">{textValue(active?.sparklerName, "فشفشه فعال")}</h3>
      <div>
        <InformationRow icon={BatteryMedium} label="ترافیک باقیمانده" value={remaining === null ? "نامشخص" : numberFormat.format(remaining) + " مگابایت"} />
        <Progress strokeColor="#1976D2" className="w-full" percent={Math.round(percentage(remaining, total))} size="small" />
      </div>
      <InformationRow icon={CalendarCheck} label="تاریخ شروع" value={formatInformationDate(active?.sparklerStartDate ?? credit?.sparklerStartDate)} />
      <InformationRow icon={CalendarX} label="تاریخ پایان" value={formatInformationDate(active?.sparklerEndDate ?? credit?.sparklerEndDate)} />
      <InformationRow icon={Clock3} label="زمان باقیمانده" value={days !== null && days > 1 ? numberFormat.format(days) + " روز" : remainingTime(active?.gorgianSparklerEndDate, currentTime)} />
      {(sparkler?.reserveSparklerStatus ?? user?.reserveSparklerStatus) && (
        <Badge count={numberFormat.format(reserves.length) + " فشفشه دیگر برای شما رزرو شده است"} color="gold" className="mb-3 w-full" />
      )}
    </div>
  );
}
