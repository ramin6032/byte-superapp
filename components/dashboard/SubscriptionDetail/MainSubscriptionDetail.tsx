"use client";

import { useUserServicesStore } from "@/stores/useUserServicesStore";
import { Alert } from "antd";
import DesktopSubscriptionDetail from "./DesktopSubscriptionDetail";
import { DesktopScreen, MobileScreen } from "@/components/Screens";
import MobileSubscriptionDetail from "./MobileSubscriptionDetail";

export default function SubscriptionDetail() {
  const active = useUserServicesStore((s) => s.activeService);
  const username = active?.username ?? "";

  if (!username) {
    return (
      <Alert
        title="هیچ اشتراک فعالی انتخاب نشده است."
        description="نام کاربری خود را بررسی نمایید."
        type="error"
        showIcon
        classNames={{
          root: "!mx-4",
          title: "!text-red-800",
          description: "!text-red-800/60",
        }}
      ></Alert>
    );
  }

  return (
    <>
      <DesktopScreen>
        <DesktopSubscriptionDetail />
      </DesktopScreen>
      <MobileScreen>
        <MobileSubscriptionDetail />
      </MobileScreen>
    </>
  );
}
