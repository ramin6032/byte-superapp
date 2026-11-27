"use client";

import { useState } from "react";
import { Alert, Card, Modal } from "antd";

import Charts from "../Charts";
import ServiceReserve from "../operations/reserveServices/service";
import DailyUsage from "../reports/dailyUsage/dailyUsage";
import { MobileServiceInfo } from "../serviceInfo/ServiceInfo";
import BandWidthGaget from "../serviceInfo/gagets/bandWidth";
import FreeNightGaget from "../serviceInfo/gagets/freeNightGaget";
import ReserveServiceGaget from "../serviceInfo/gagets/reserveServiceGaget";
import ReserveTrafficGaget from "../serviceInfo/gagets/reserveTrafficGaget";
import SparklerGaget from "../serviceInfo/gagets/sparklerGaget";
import StaticIpGaget from "../serviceInfo/gagets/staticIpGaget";
import { useUserServicesStore } from "@/stores/useUserServicesStore";
import { useUserInfo } from "@/hooks/useUserInfo";
import { useUserCreditInfo } from "@/hooks/useUserCreditInfo";

export default function MobileSubscriptionDetail() {
  const active = useUserServicesStore((s) => s.activeService);
  const username = active?.username ?? "";
  const userInfoQuery = useUserInfo(username);
  const userCreditQuery = useUserCreditInfo(username);

  const user = userInfoQuery.data?.ok ? userInfoQuery.data.data : undefined;
  const credit = userCreditQuery.data?.ok
    ? userCreditQuery.data.data
    : undefined;

  const [isDiscountModalOpen, setIsDiscountModalOpen] = useState(false);
  const [reserveServiceModalUsername, setReserveServiceModalUsername] =
    useState<string | null>(null);

  const isPishgamanMobile = user?.serviceType === "wifiMobilePishgaman";

  return (
    <main className="mx-auto flex w-full min-w-0 shrink-0 flex-col gap-2 p-2">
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

      {/* Service gadgets */}
      {user && (
        <section
          key={user.netAccUsername}
          dir="rtl"
          aria-label="امکانات سرویس"
          tabIndex={0}
          className="scrollbar-hide flex w-full min-w-0 flex-nowrap items-start gap-3 overflow-x-auto overscroll-x-contain  motion-safe:scroll-smooth [-webkit-overflow-scrolling:touch] [&>*]:w-32 [&>*]:shrink-0"
        >
          {!isPishgamanMobile && (
            <>
              <ReserveServiceGaget user={user} />
              <ReserveTrafficGaget
                user={user}
                credit={credit}
                isLoading={userCreditQuery.isPending}
                error={userCreditQuery.error}
              />
              <SparklerGaget
                user={user}
                credit={credit}
                isLoading={userCreditQuery.isPending}
                error={userCreditQuery.error}
              />
              <StaticIpGaget user={user} />
              <FreeNightGaget user={user} />
            </>
          )}
          <BandWidthGaget user={user} />
        </section>
      )}

      {user && (
        <Card
          size="small"
          title="مصرف روزانه (30 روز اخیر)"
          className="min-w-0"
        >
          <DailyUsage
            key={username}
            username={username}
            customerServiceType={user.customerServiceType}
          />
        </Card>
      )}

      {user && (
        <Modal
          open={reserveServiceModalUsername === username}
          title="فعالسازی سرویس رزرو"
          footer={null}
          centered
          onCancel={() => setReserveServiceModalUsername(null)}
          destroyOnHidden
        >
          <ServiceReserve key={username} user={user} />
        </Modal>
      )}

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
