"use client";

import { Alert } from "antd";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import { useBandwidthUpgradePackages } from "@/hooks/useServiceUpgradePackages";
import PackageCatalog from "../PackageCatalog";
import { getPackagePayment } from "../paymentModal/paymentTypes";
import { packageMeasure, packageNumber, saleRecords } from "../packageUtils";

export default function BandwidthUpgrade({
  username,
  user,
}: {
  username: string;
  user: UserInfoResponse;
}) {
  const query = useBandwidthUpgradePackages(user.intUserID, user.serviceType);
  const packages = saleRecords(query.data?.ok ? query.data.data : null)
    .sort(
      (a, b) => (packageNumber(a.speed) ?? 0) - (packageNumber(b.speed) ?? 0),
    )
    .map((item, index) => ({
      id: String(item.speed ?? index),
      title: `ارتقای سرعت به ${packageMeasure(item.speed, "مگابیت", 1024)}`,
      price: packageNumber(item.realPrice),
      payment: getPackagePayment("bandwidth", user, item),
      details: [
        {
          label: "سرعت",
          value: packageMeasure(item.speed, "مگابیت بر ثانیه", 1024),
        },
        {
          label: "زمان باقی‌مانده سرویس",
          value: packageMeasure(item.remainedMonth, "ماه"),
        },
      ],
    }));

  return (
    <PackageCatalog
      query={query}
      packages={packages}
      user={user}
      username={username}
      emptyDescription="سرعت بالاتری برای این سرویس موجود نیست."
    >
      <Alert
        type="info"
        showIcon
        description="قبل از ارتقای سرعت، کیفیت خط یا لینک خود را از همکاران بخش فنی استعلام بگیرید."
        style={{ marginBottom: "1rem" }}
      />
    </PackageCatalog>
  );
}
