"use client";

import { Gauge } from "lucide-react";
import { useRouter } from "next/navigation";
import Gaget, {
  numberFormat,
  numericValue,
  type UserGagetProps,
} from "./Gaget";

export default function BandWidthGaget({ user }: UserGagetProps) {
  const router = useRouter();
  const bandwidth = numericValue(user.serviceBandWidth);
  return (
    <Gaget
      label="پهنای باند"
      icon={Gauge}
      value={
        bandwidth === null ? "نامشخص" : numberFormat.format(bandwidth / 1024)
      }
      unit={bandwidth === null ? undefined : "Mb/s"}
      onClick={() => {
        if (user.serviceType !== "wifiMobilePishgaman" && !user.isExpired)
          router.push("/bandwidthUpgrade");
      }}
      buttonLabel="ارتقای سرعت"
      disabled={user.isExpired || user.serviceType === "wifiMobilePishgaman"}
    />
  );
}
