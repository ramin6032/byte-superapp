"use client";

import { useState } from "react";
import { Alert, Badge, Button, Card, Modal, Skeleton } from "antd";
import { BatteryFull, Globe } from "lucide-react";
import Link from "next/link";

import Charts from "../Charts";
import { MobileServiceInfo } from "../serviceInfo/ServiceInfo";
import { useActiveDiscountCode } from "@/hooks/useActiveDiscountCode";
import { useUserServicesStore } from "@/stores/useUserServicesStore";
import { useUserInfo } from "@/hooks/useUserInfo";
import { useUserCreditInfo } from "@/hooks/useUserCreditInfo";

export default function MobileSubscriptionDetail() {
  const active = useUserServicesStore((s) => s.activeService);
  const username = active?.username ?? "";
  const userInfoQuery = useUserInfo(username);
  const discountCodeQuery = useActiveDiscountCode(username);
  const userCreditQuery = useUserCreditInfo(username);

  const user = userInfoQuery.data?.ok ? userInfoQuery.data.data : undefined;
  const credit = userCreditQuery.data?.ok
    ? userCreditQuery.data.data
    : undefined;

  const [isDiscountModalOpen, setIsDiscountModalOpen] = useState(false);

  const discountCodeList = discountCodeQuery.data?.ok
    ? (discountCodeQuery.data.data ?? [])
    : [];

  const isPishgamanMobile = user?.serviceType === "wifiMobilePishgaman";
  const reserveCount = user?.reserveServiceStatus
    ? (user?.reserveServices?.length ?? 0)
    : 0;
  const hasDiscountCodes = discountCodeList.length > 0;

  return (
    <main className="mx-auto flex flex-1 w-full flex-col gap-2 p-2">
      {user?.use128kb ? (
        <Alert
          type="warning"
          showIcon
          closable
          description="شما در حال استفاده از سرعت 128 کیلوبیت در ثانیه هستید، جهت رفع محدودیت نسبت به خرید ترافیک اقدام کنید."
          className="text-sm"
        />
      ) : null}

      {/* Stories */}

      <Card size="small">
        <Charts />
      </Card>

      <MobileServiceInfo
        user={user}
        credit={credit}
        isLoading={userInfoQuery.isPending}
        isCreditLoading={userCreditQuery.isPending}
        error={userInfoQuery.error}
        creditError={userCreditQuery.error}
        onRetry={() => {
          void userInfoQuery.refetch();
          void userCreditQuery.refetch();
        }}
      />

      {/* Reserved traffic and IP address */}
      <div className="grid grid-cols-2 gap-2">
        <div className="min-w-0">
          {credit ? (
            <Card size="small" className="h-full min-h-[76px]">
              <div className="flex items-center gap-1.5">
                <BatteryFull size={21} strokeWidth={1.5} />
                <span className="text-xs">ترافیک رزرو</span>
              </div>

              <div className="mt-2 text-center text-sm font-medium">
                {credit.deposit ? (
                  <>
                    {Math.round(
                      Number.parseInt(String(credit.deposit), 10) / 1024,
                    )}{" "}
                    <small className="text-xs font-normal">گیگابایت</small>
                  </>
                ) : (
                  "ندارد"
                )}
              </div>
            </Card>
          ) : (
            <Skeleton.Button
              active
              block
              size="large"
              className="!h-[76px] !w-full"
            />
          )}
        </div>

        <div className="min-w-0">
          {user ? (
            <Badge.Ribbon
              text={user.onlineStatus ? "آنلاین" : "آفلاین"}
              color={user.onlineStatus ? "cyan" : "#ef9a9a"}
              className="text-xs"
            >
              <Card size="small" className="h-full min-h-[76px]">
                <div className="flex items-center gap-1.5">
                  <Globe size={21} strokeWidth={1.5} />
                  <span className="text-xs">آی پی شما</span>
                </div>

                <p
                  dir="ltr"
                  className="mt-2 break-all text-center text-sm font-medium"
                >
                  {user.remoteIp || "-"}
                </p>
              </Card>
            </Badge.Ribbon>
          ) : (
            <Skeleton.Button
              active
              block
              size="large"
              className="!h-[76px] !w-full"
            />
          )}
        </div>
      </div>

      {/* Reservation and discount actions */}
      {!isPishgamanMobile && (
        <div className="grid grid-cols-2 gap-2">
          <Badge
            count={reserveCount}
            showZero={false}
            offset={[7, 5]}
            color="gold"
            className="w-full"
          >
            <Link
              href="/activeReserve?key=1"
              className="block w-full"
              aria-disabled={!user?.reserveServiceStatus}
              tabIndex={user?.reserveServiceStatus ? undefined : -1}
              onClick={(event) => {
                if (!user?.reserveServiceStatus) event.preventDefault();
              }}
            >
              <Button
                block
                disabled={!user?.reserveServiceStatus}
                size="large"
                className="!text-xs !font-medium"
              >
                فعالسازی سرویس رزرو
              </Button>
            </Link>
          </Badge>

          <Badge
            count={discountCodeList.length}
            showZero={false}
            offset={[7, 5]}
            color="gold"
            className="w-full"
          >
            <Button
              block
              disabled={!hasDiscountCodes}
              size="large"
              className="!text-xs !font-medium"
              onClick={() => setIsDiscountModalOpen(true)}
            >
              کدهای تخفیف
            </Button>
          </Badge>
        </div>
      )}

      <Card size="small">DailyUsage</Card>

      <Modal
        open={isDiscountModalOpen}
        footer={null}
        onCancel={() => setIsDiscountModalOpen(false)}
        destroyOnHidden
      >
        <div className="mt-3">DiscountCodes</div>
      </Modal>
    </main>
  );
}
