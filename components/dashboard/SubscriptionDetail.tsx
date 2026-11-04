"use client";

import { useUserCreditInfo } from "@/hooks/useUserCreditInfo";
import { useUserInfo } from "@/hooks/useUserInfo";
import { useUserSparklerInfo } from "@/hooks/useUserSparklerInfo";
import { useUserServicesStore } from "@/stores/useUserServicesStore";
import { Alert } from "antd";

export default function SubscriptionDetail() {
  const active = useUserServicesStore((s) => s.activeService);
  const username = active?.username ?? "";
  const serviceType = active?.serviceType ?? "";
  const intUserID = active?.intUserID ?? "";

  const userInfo = useUserInfo(username);
  const creditInfo = useUserCreditInfo(username);
  const sparklerInfo = useUserSparklerInfo(username, serviceType, intUserID);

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
      <pre>{JSON.stringify(userInfo.data, null, 2)}</pre>
      <pre>{JSON.stringify(creditInfo.data, null, 2)}</pre>
      <pre>{JSON.stringify(sparklerInfo.data, null, 2)}</pre>
    </>
  );
}
