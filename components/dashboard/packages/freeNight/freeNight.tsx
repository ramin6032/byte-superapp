"use client";

import { Alert } from "antd";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import { useFreeNightInfo } from "@/hooks/useServiceUpgradePackages";
import PackageCatalog from "../PackageCatalog";
import { getPackagePayment } from "../paymentModal/paymentTypes";
import { packageMeasure, packageNumber, saleRecords } from "../packageUtils";

export default function FreeNight({
  username,
  user,
}: {
  username: string;
  user: UserInfoResponse;
}) {
  const query = useFreeNightInfo(user.intUserID, user.serviceType);
  const packages = saleRecords(query.data?.ok ? query.data.data : null).map(
    (item, index) => ({
      id: String(index),
      title: "فعال کردن رایگان شبانه",
      price: packageNumber(item.realPrice),
      payment: getPackagePayment("freenight", user, item),
      details: [
        {
          label: "زمان باقی‌مانده سرویس",
          value: packageMeasure(item.remainedMonth, "ماه"),
        },
        { label: "ساعت رایگان شبانه", value: "۲ تا ۷ بامداد" },
      ],
    }),
  );

  return (
    <PackageCatalog
      query={query}
      packages={packages}
      user={user}
      username={username}
    >
      <Alert
        type="info"
        showIcon
        description="ساعت رایگان شبانه ۲ تا ۷ بامداد است. سرعت سرویس در این ساعات کاهش می‌یابد."
        style={{ marginBottom: "1rem" }}
      />
    </PackageCatalog>
  );
}
