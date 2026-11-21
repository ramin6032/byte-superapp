"use client";

import { useUserInfo } from "@/hooks/useUserInfo";
import { useUserCreditInfo } from "@/hooks/useUserCreditInfo";
import { useUserServicesStore } from "@/stores/useUserServicesStore";
import { Alert, Card } from "antd";
import Charts from "../Charts";
import ServiceInfo from "../serviceInfo/ServiceInfo";

export default function DesktopSubscriptionDetail() {
  const active = useUserServicesStore((s) => s.activeService);
  const username = active?.username ?? "";
  const userInfo = useUserInfo(username);
  const creditInfo = useUserCreditInfo(username);

  const user = userInfo.data?.ok ? userInfo.data.data : undefined;
  const credit = creditInfo.data?.ok ? creditInfo.data.data : undefined;
  const retryServiceInfo = () => {
    void userInfo.refetch();
    void creditInfo.refetch();
  };

  if (userInfo.isPending) {
    return <ServiceInfo isLoading />;
  }

  if (!user) {
    return (
      <ServiceInfo
        error={userInfo.error || "در دریافت اطلاعات سرویس مشکلی پیش آمده است."}
        onRetry={retryServiceInfo}
      />
    );
  }

  if (user)
    return (
      <>
        <div
          className=" px-3 grid grid-cols-1 gap-3 lg:grid-cols-12 items-stretch"
          dir="ltr"
        >
          {user?.use128kb ? (
            <Alert
              banner
              type="warning"
              showIcon
              description="شما در حال استفاده  سرعت 128 کیلوبیت در ثانیه هستید، جهت رفع محدودیت نسبت به خرید ترافیک اقدام کنید"
              closeIcon
              className="col-span-12"
            />
          ) : null}
          <div className="lg:col-span-3 col-span-12">
            <Card
              variant="borderless"
              style={{ height: "100%" }}
              styles={{ body: { height: "100%" } }}
            >
              <Charts />
            </Card>
          </div>
          <div className="lg:col-span-9 col-span-12">
            <ServiceInfo
              user={user}
              credit={credit}
              isCreditLoading={creditInfo.isPending}
              creditError={creditInfo.error}
              onRetry={retryServiceInfo}
            />
          </div>
        </div>

        <div
          className="px-3 grid grid-cols-1 gap-3 lg:grid-cols-12 items-stretch flex-1"
          dir="ltr"
        >
          <div
            className={
              user?.serviceType !== "wifiMobilePishgaman"
                ? "lg:col-span-7 col-span-12"
                : "col-span-12"
            }
            dir="rtl"
          >
            <Card
              variant="borderless"
              style={{ height: "100%" }}
              styles={{ body: { height: "100%" } }}
            >
              Reports
            </Card>
          </div>
          {user?.serviceType !== "wifiMobilePishgaman" && (
            <div className="lg:col-span-5 col-span-12" dir="rtl">
              <Card
                variant="borderless"
                style={{ height: "100%" }}
                styles={{ body: { height: "100%" } }}
              >
                Operations
              </Card>
            </div>
          )}
        </div>
      </>
    );

  return;
}
