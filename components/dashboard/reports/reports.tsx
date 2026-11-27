"use client";

import { Tabs, type TabsProps } from "antd";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import ConnectionReport from "./connections/connectionReportContainer";
import TransactionReport from "./transactions/transactionsReportContainer";
import SparklerReport from "./sparklers/sparklersReportContainer";
import DiscountCodeReport from "./discountCodes/discountCodesReportContainer";
import DailyUsage from "./dailyUsage/dailyUsage";

type Props = {
  username: string;
  user: UserInfoResponse;
  hideDailyUsage?: boolean;
};

export default function Reports({
  username,
  user,
  hideDailyUsage = false,
}: Props) {
  const items: TabsProps["items"] = [
    {
      key: "dailyUsage",
      label: "مصرف روزانه",
      children: (
        <DailyUsage
          username={username}
          customerServiceType={user.customerServiceType}
        />
      ),
    },
    {
      key: "ConnectionReport",
      label: "گزارش اتصال",
      children: <ConnectionReport username={username} />,
    },
    {
      key: "TransactionReport",
      label: "گزارش تراکنش",
      children: <TransactionReport username={username} user={user} />,
    },
  ];

  if (user.serviceType !== "wifiMobilePishgaman") {
    items.push(
      {
        key: "SparklerReport",
        label: "گزارش فشفشه‌ها",
        children: (
          <SparklerReport username={username} serviceType={user.serviceType} />
        ),
      },
      {
        key: "DiscountCodeReport",
        label: "گزارش کدهای تخفیف",
        children: <DiscountCodeReport username={username} />,
      },
    );
  }

  if (hideDailyUsage) items.shift();

  return (
    <section className="h-full min-w-0" dir="rtl" aria-label="گزارش‌های اشتراک">
      <Tabs
        key={`${username}-${user.serviceType}`}
        defaultActiveKey="dailyUsage"
        items={items}
      />
    </section>
  );
}
