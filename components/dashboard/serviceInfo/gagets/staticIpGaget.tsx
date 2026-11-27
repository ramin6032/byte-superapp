"use client";

import { useState } from "react";
import { Alert, Modal } from "antd";
import { Globe, Info } from "lucide-react";
import { useRouter } from "next/navigation";
import { getPackageHref } from "../../packages/packageRoutes";
import { useUserStaticIpInfo } from "@/hooks/useUserStaticIpInfo";
import IPInformation from "../../operations/info/ip";
import Gaget, {
  numberFormat,
  numericValue,
  percentage,
  type UserGagetProps,
} from "./Gaget";
import { ModalDecoration, QueryFeedback } from "./GagetModals";

export default function StaticIpGaget({ user }: UserGagetProps) {
  const [openModal, setOpenModal] = useState(false);
  const router = useRouter();
  const query = useUserStaticIpInfo(user.netAccUsername);
  const staticIp = query.data?.ok ? query.data.data : undefined;
  const hasStaticIp = staticIp?.hasStaticIp ?? user.hasStaticIp;
  const hasReserve = staticIp?.hasReserveStaticIp ?? false;
  const days = numericValue(staticIp?.staticIpRemindDays);
  const totalDays = numericValue(staticIp?.totalStaticIpDays);
  const value = hasStaticIp
    ? days === null
      ? "فعال"
      : days === 1
        ? "فقط امروز"
        : numberFormat.format(days)
    : "ندارد";
  const error = query.isError
    ? query.error.message
    : query.data && !query.data.ok
      ? query.data.message
      : undefined;

  return (
    <>
      <Gaget
        label="آی پی ثابت"
        icon={Globe}
        iconSize={28}
        value={value}
        unit={
          hasStaticIp && days !== null && days !== 1 ? "روز دیگر" : undefined
        }
        unitBelow
        percent={hasStaticIp ? percentage(days, totalDays) : 0}
        active={hasStaticIp}
        segmented
        isLoading={query.isLoading}
        badgeCount={hasStaticIp && hasReserve ? 1 : undefined}
        opensDialog={hasStaticIp || hasReserve}
        onClick={() => {
          if (hasStaticIp || hasReserve) setOpenModal(true);
          else if (
            user.serviceType !== "wifiMobilePishgaman" &&
            !user.isExpired
          )
            router.push(getPackageHref(user.netAccUsername, "staticIp"));
        }}
        buttonLabel="فعالسازی"
        disabled={user.isExpired || user.serviceType === "wifiMobilePishgaman"}
        link={getPackageHref(user.netAccUsername, "staticIp")}
      />
      <Modal
        open={openModal}
        onCancel={() => setOpenModal(false)}
        title={<span className="sr-only">اطلاعات آی پی ثابت</span>}
        footer={null}
        centered
        closeIcon={false}
        destroyOnHidden
      >
        <div className="relative z-10 mt-3" dir="rtl">
          <IPInformation user={user} staticIp={staticIp} />
          {hasReserve && (
            <Alert
              description="شما دارای آی پی ثابت رزرو می باشید"
              type="info"
              className="mt-4 !p-2"
              showIcon
              icon={<Info size={18} />}
            />
          )}
          <QueryFeedback
            isLoading={query.isLoading}
            error={error}
            onRetry={() => {
              void query.refetch();
            }}
          />
        </div>
        <ModalDecoration icon={Globe} active={hasStaticIp} />
      </Modal>
    </>
  );
}
