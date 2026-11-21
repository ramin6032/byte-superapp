"use client";
import { Tabs } from "antd";
import Support from "./support";
import Sale from "./sale";
import Collect from "./collect";
import ShowFactor from "./showFactor";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { isMobile } from "react-device-detect";

export default function Request() {
  const searchParams = useSearchParams();
  const tabKey = searchParams.get("key");
  const [detectDevice, setDetectDevice] = useState(false);

  useEffect(() => {
    setDetectDevice(true);
  }, []);

  const items = isMobile
    ? [
        {
          key: "1",
          label: "پشتیبانی فنی",
          children: <Support />,
        },
        {
          key: "2",
          label: "واحد فروش",
          children: <Sale />,
        },
        {
          key: "3",
          label: "جمع آوری سرویس",
          children: <Collect />,
        },
      ]
    : [
        {
          key: "1",
          label: "پشتیبانی فنی",
          children: <Support />,
        },
        {
          key: "2",
          label: "واحد فروش",
          children: <Sale />,
        },
        {
          key: "3",
          label: "مشاهده فاکتور",
          children: <ShowFactor />,
        },
        {
          key: "4",
          label: "جمع آوری سرویس",
          children: <Collect />,
        },
      ];

  if (detectDevice)
    return <Tabs defaultActiveKey={tabKey || "1"} items={items} />;

  return null;
}
