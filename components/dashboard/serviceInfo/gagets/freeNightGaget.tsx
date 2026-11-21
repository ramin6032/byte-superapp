"use client";

import { BedDouble } from "lucide-react";
import { useRouter } from "next/navigation";
import Gaget, { type UserGagetProps } from "./Gaget";

export default function FreeNightGaget({ user }: UserGagetProps) {
  const router = useRouter();
  return (
    <Gaget
      label="رایگان شبانه"
      icon={BedDouble}
      value={user.freeNightStatus ? "فعال" : "ندارد"}
      percent={user.freeNightStatus ? 100 : 0}
      onClick={() => {
        if (
          user.serviceType !== "wifiMobilePishgaman" &&
          !user.isExpired &&
          !user.freeNightStatus
        )
          router.push("/freeNight");
      }}
      disabled={
        user.isExpired ||
        user.serviceType === "wifiMobilePishgaman" ||
        user.freeNightStatus
      }
      buttonLabel="فعالسازی"
    />
  );
}
