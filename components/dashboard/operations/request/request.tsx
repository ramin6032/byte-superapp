"use client";

import { Tabs, type TabsProps } from "antd";
import { useSearchParams } from "next/navigation";
import Support from "./support";
import Sale from "./sale";
import Collect from "./collect";
import ShowFactor from "./showFactor";
import type { RequestProps } from "./requestConfig";

export default function Request({ user }: RequestProps = {}) {
  const tabKey = useSearchParams().get("key");
  const items: TabsProps["items"] = [
    { key: "1", label: "پشتیبانی فنی", children: <Support user={user} /> },
    { key: "2", label: "واحد فروش", children: <Sale user={user} /> },
    { key: "3", label: "درخواست فاکتور", children: <ShowFactor user={user} /> },
    { key: "4", label: "جمع‌آوری سرویس", children: <Collect user={user} /> },
  ];

  return <Tabs defaultActiveKey={tabKey && ["1", "2", "3", "4"].includes(tabKey) ? tabKey : "1"} items={items} />;
}
