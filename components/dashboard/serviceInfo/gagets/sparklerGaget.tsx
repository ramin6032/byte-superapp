"use client";

import { useState } from "react";
import { Modal } from "antd";
import { Rocket } from "lucide-react";
import { useRouter } from "next/navigation";
import { getPackageHref } from "../../packages/packageRoutes";
import { useUserSparklerInfo } from "@/hooks/useUserSparklerInfo";
import SparklerReserve from "../../operations/reserveServices/sparkler";
import SparklerInformation from "../../operations/info/sparkler";
import Gaget, {
  numberFormat,
  numericValue,
  percentage,
  recordValue,
  type CreditGagetProps,
  type UserGagetProps,
} from "./Gaget";
import { QueryFeedback } from "./GagetModals";

type SparklerGagetProps = UserGagetProps & CreditGagetProps;

export default function SparklerGaget({
  user,
  credit,
  isLoading = false,
  error: creditError,
}: SparklerGagetProps) {
  const [openModal, setOpenModal] = useState(false);
  const router = useRouter();
  const query = useUserSparklerInfo(
    user.netAccUsername,
    user.serviceType,
    user.intUserID,
  );
  const sparkler = query.data?.ok ? query.data.data : undefined;
  const active = recordValue(sparkler?.activeSparkler ?? user.activeSparkler);
  const hasActive = sparkler?.activeSparklerStatus ?? user.sparklerStatus;
  const hasReserve =
    sparkler?.reserveSparklerStatus ?? user.reserveSparklerStatus;
  const reserves = sparkler?.reserveSparkler ?? user.reserveSparkler ?? [];
  const remaining = numericValue(
    active?.sparklerRemaindCredit ?? credit?.sparklerRemaindCredit,
  );
  const total = numericValue(
    active?.sparklerTraffic ?? credit?.sparklerTotalTraffic,
  );
  const value = hasActive
    ? remaining === null
      ? "فعال"
      : numberFormat.format(Math.round(remaining / 1024))
    : hasReserve
      ? numberFormat.format(reserves.length)
      : "ندارد";
  const error = query.isError
    ? query.error.message
    : query.data && !query.data.ok
      ? query.data.message
      : creditError;

  return (
    <>
      <Gaget
        label={hasActive ? "فشفشه فعال" : "فشفشه رزرو"}
        icon={Rocket}
        iconSize={32}
        value={value}
        unit={hasActive && remaining !== null ? "GB" : undefined}
        percent={
          hasActive ? percentage(remaining, total) : hasReserve ? 100 : 0
        }
        active={hasActive}
        segmented
        isLoading={
          hasActive && remaining === null && (query.isLoading || isLoading)
        }
        badgeCount={hasActive && hasReserve ? reserves.length : undefined}
        opensDialog={hasActive || hasReserve}
        onClick={() => {
          if (hasActive || hasReserve) setOpenModal(true);
          else if (
            user.serviceType !== "wifiMobilePishgaman" &&
            !user.isExpired
          )
            router.push(getPackageHref(user.netAccUsername, "sparkler"));
        }}
        disabled={user.serviceType === "wifiMobilePishgaman" || user.isExpired}
        format={
          !hasActive && hasReserve ? (
            <span className="mx-auto flex size-[50px] items-center justify-center rounded-full  text-lg font-medium bg-[#e3f2fd] text-[#1565c0]">
              {value}
            </span>
          ) : undefined
        }
        buttonLabel="خرید فشفشه"
        link={getPackageHref(user.netAccUsername, "sparkler")}
      />
      <Modal
        open={openModal}
        onCancel={() => setOpenModal(false)}
        title={
          <span className="sr-only">
            {hasActive ? "اطلاعات فشفشه فعال" : "فعالسازی فشفشه رزرو"}
          </span>
        }
        footer={null}
        centered
        closeIcon={false}
        destroyOnHidden
      >
        <div className="relative z-10 mt-3" dir="rtl">
          {hasActive ? (
            <SparklerInformation
              user={user}
              sparkler={sparkler}
              credit={credit}
            />
          ) : (
            <SparklerReserve user={user} sparkler={sparkler} />
          )}
          <QueryFeedback
            isLoading={query.isLoading}
            error={error}
            onRetry={() => {
              void query.refetch();
            }}
          />
        </div>
      </Modal>
    </>
  );
}
