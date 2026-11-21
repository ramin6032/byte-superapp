"use client";

import { Alert, Badge, Empty, Progress } from "antd";
import { CalendarCheck, CalendarX, Clock3, Globe, Info, Network } from "lucide-react";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import type { UserStaticIpInfoResponse } from "@/actions/staticIpInfo";
import { useUserStaticIpInfo } from "@/hooks/useUserStaticIpInfo";
import { numericValue, numberFormat, percentage, textValue } from "../../serviceInfo/gagets/Gaget";
import { useOperationUser } from "../useOperationUser";
import InformationRow, { formatInformationDate } from "./InformationRow";

type IPInformationProps = {
  user?: UserInfoResponse | null;
  staticIp?: UserStaticIpInfoResponse | null;
};

export default function IPInformation({ user: providedUser, staticIp: providedIp }: IPInformationProps = {}) {
  const { user, username, isLoading: isUserLoading, error: userError } = useOperationUser(providedUser);
  const query = useUserStaticIpInfo(username);
  const staticIp = (query.data?.ok ? query.data.data : undefined) ?? providedIp;
  const error = query.isError ? query.error.message : query.data && !query.data.ok ? query.data.message : userError;

  if (!staticIp && (isUserLoading || query.isLoading)) {
    return <p role="status" className="p-3 text-center text-xs text-[#52759F]">دریافت اطلاعات...</p>;
  }
  if (!staticIp && error) {
    return <Alert type="error" description={error} showIcon icon={<Info size={18} />} />;
  }
  if (!(staticIp?.hasStaticIp ?? user?.hasStaticIp)) {
    return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="شما آی پی ثابت ندارید" className="mt-5" />;
  }

  const days = numericValue(staticIp?.staticIpRemindDays);
  const totalDays = numericValue(staticIp?.totalStaticIpDays);
  return (
    <div dir="rtl" className="relative z-10 mt-3 space-y-4">
      <InformationRow icon={Globe} label="آی پی ثابت" value={textValue(staticIp?.staticIpAddress || user?.staticIpAddress || user?.assignIp)} />
      <div>
        <InformationRow icon={Clock3} label="زمان باقیمانده" value={days === null ? "نامشخص" : days <= 1 ? "فقط امروز" : numberFormat.format(days) + " روز"} />
        <Progress strokeColor="#7986CB" className="w-full" percent={Math.round(percentage(days, totalDays))} size="small" />
      </div>
      <InformationRow icon={CalendarCheck} label="تاریخ شروع" value={formatInformationDate(staticIp?.staticIpStartDate)} />
      <InformationRow icon={CalendarX} label="تاریخ پایان" value={formatInformationDate(staticIp?.staticIpEndDate)} />
      <InformationRow icon={Network} label="کلاس آی پی" value={staticIp?.hasStaticIpClass ? textValue(staticIp.staticIpClass) : "ندارد"} />
      {staticIp?.hasReserveStaticIp && (
        <Badge count="شما دارای آی پی رزرو می باشید" color="gold" className="w-full" />
      )}
    </div>
  );
}
