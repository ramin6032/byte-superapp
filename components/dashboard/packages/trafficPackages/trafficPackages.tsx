"use client";

import type { UserInfoResponse } from "@/actions/userInfoAction";
import { useActiveTrafficPackages } from "@/hooks/useActiveTrafficPackages";
import PackageCatalog from "../PackageCatalog";
import { getPackagePayment } from "../paymentModal/paymentTypes";
import { packageFlag, packageMeasure, packageNumber, packageRecords, packageText } from "../packageUtils";

export default function TrafficPackages({ user, username }: { user: UserInfoResponse; username: string }) {
  const query = useActiveTrafficPackages(user.serviceType, user.intUserID, user.providerID);
  const records = packageRecords(query.data?.ok ? query.data.data : null)
    .sort((a, b) => (packageNumber(a.extraGigAmount) ?? 0) - (packageNumber(b.extraGigAmount) ?? 0));
  const packages = records.map((item, index) => ({
    id: String(item.ID ?? index),
    title: packageText(item.extraGigTitle, "بسته ترافیک"),
    price: packageNumber(item.extraGigPriceAmount),
    originalPrice: packageNumber(item.showPrice),
    payment: getPackagePayment("traffic", user, item),
    details: [
      { label: "ترافیک بین‌الملل", value: packageMeasure(item.extraGigAmount, "گیگابایت") },
      ...(packageNumber(item.freeGigAmount)
        ? [{ label: "ترافیک هدیه", value: packageMeasure(item.freeGigAmount, "گیگابایت") }]
        : []),
      ...(packageNumber(item.buyLimitation)
        ? [{ label: "حداکثر خرید", value: packageMeasure(item.buyLimitation, "بار") }]
        : []),
    ],
    badges: [
      ...(packageFlag(item.isForFestival) ? ["جشنواره"] : []),
      ...(packageFlag(item.isActiveDiscountCode) ? ["امکان استفاده از کد تخفیف"] : []),
      ...(packageFlag(item.packageLimitation) ? ["سقف خرید تکمیل شده"] : []),
    ],
  }));

  return (
    <PackageCatalog query={query} packages={packages} user={user} username={username}>
      <p className="text-xs leading-6 text-[#52759F]">
        ترافیک داخلی نیم‌بها محاسبه می‌شود. مبلغ‌ها بدون احتساب مالیات بر ارزش افزوده هستند.
      </p>
    </PackageCatalog>
  );
}
