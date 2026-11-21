"use client";

import { Tabs, type TabsProps } from "antd";
import { useSearchParams } from "next/navigation";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import ServiceReserve from "./service";
import SparklerReserve from "./sparkler";

export default function ReserveServices({ user }: { user?: UserInfoResponse | null } = {}) {
  const tabKey = useSearchParams().get("key");
  const items: TabsProps["items"] = [
    { key: "1", label: "فعالسازی سرویس رزرو", children: <ServiceReserve user={user} /> },
    { key: "2", label: "فعالسازی فشفشه رزرو", children: <SparklerReserve user={user} /> },
  ];
  return <Tabs defaultActiveKey={tabKey === "2" ? "2" : "1"} items={items} />;
}
