"use client";

import { Card } from "antd";

import { useUserInfo } from "@/hooks/useUserInfo";
import { ReportError, ReportLoading } from "./ReportFeedback";
import Reports from "./reports";

export default function SubscriptionReports({
  username,
}: {
  username: string;
}) {
  const userInfo = useUserInfo(username);
  const user = userInfo.data?.ok ? userInfo.data.data : undefined;

  return (
    <Card size="small" className="min-w-0">
      {user ? (
        <Reports username={username} user={user} hideDailyUsage />
      ) : userInfo.isPending ? (
        <ReportLoading />
      ) : (
        <ReportError
          message={
            userInfo.error || "در دریافت اطلاعات اشتراک مشکلی پیش آمده است."
          }
          onRetry={() => {
            void userInfo.refetch();
          }}
        />
      )}
    </Card>
  );
}
