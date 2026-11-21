"use client";

import { Tabs, type TabsProps } from "antd";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import IPInformation from "./ip";
import SparklerInformation from "./sparkler";

export default function IpInformation({ user }: { user?: UserInfoResponse | null } = {}) {
  const items: TabsProps["items"] = [
    { key: "1", label: "مشخصات آی پی ثابت", children: <IPInformation user={user} /> },
    { key: "2", label: "مشخصات فشفشه فعال", children: <SparklerInformation user={user} /> },
  ];
  return <Tabs defaultActiveKey="1" items={items} />;
}
