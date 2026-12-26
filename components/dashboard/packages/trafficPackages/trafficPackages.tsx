"use client";

import type { UserInfoResponse } from "@/actions/userInfoAction";
import { useActiveTrafficPackages } from "@/hooks/useActiveTrafficPackages";
import { useUserLoyalityDiscountInfo } from "@/hooks/useUserLoyalityDiscountInfo";
import PackageCatalog from "../PackageCatalog";
import { getPackagePayment } from "../paymentModal/paymentTypes";
import { packageFlag, packageMeasure, packageNumber, packageRecords, packageText } from "../packageUtils";
import type { LoyaltyDiscountInfo } from "@/actions/loyaltyDiscountAction";

export default function TrafficPackages({ user, username }: { user: UserInfoResponse; username: string }) {
  const query = useActiveTrafficPackages(user.serviceType, user.intUserID, user.providerID);

  const nationalCode =
    String(user.personType) === "1" ? user.nationalCode : user.companyNationalID;

  const loyaltyQuery = useUserLoyalityDiscountInfo({
    nationalCode: nationalCode ?? "",
    serviceType: user.serviceType,
    intUserID: Number(user.intUserID),
  });

  const loyaltyList = (loyaltyQuery.data?.ok ? loyaltyQuery.data.data : null) ?? [];

  function loyaltyForPackage(pkg: Record<string, unknown>): LoyaltyDiscountInfo | null {
    for (const loyal of loyaltyList) {
      if (loyal.saleType !== ",109," && loyal.saleType !== ",141,") continue;
      let isDiscountForThisPackage = false;
      if (loyal.packageCategories === ",all,") {
        isDiscountForThisPackage = true;
      } else {
        for (const cat of loyal.packageCategories.split(",")) {
          if (String(pkg.forServiceCategories ?? "").includes(cat)) isDiscountForThisPackage = true;
        }
      }
      if (!isDiscountForThisPackage) continue;
      let isDiscountForThisSale = false;
      if (loyal.salePackages === ",all,") {
        isDiscountForThisSale = true;
      } else {
        for (const sp of loyal.salePackages.split(",")) {
          if (String(pkg.ID) === sp) isDiscountForThisSale = true;
        }
      }
      if (isDiscountForThisPackage && isDiscountForThisSale) return loyal;
    }
    return null;
  }

  const records = packageRecords(query.data?.ok ? query.data.data : null)
    .sort((a, b) => (packageNumber(a.extraGigAmount) ?? 0) - (packageNumber(b.extraGigAmount) ?? 0));

  const packages = records.map((item, index) => {
    const loyal = loyaltyForPackage(item as Record<string, unknown>);
    const priceAmount = packageNumber(item.extraGigPriceAmount) ?? 0;
    const priceAfterDiscount = loyal
      ? (priceAmount * Number(loyal.discountPercent)) / 100 > Number(loyal.maxOffer)
        ? priceAmount - Number(loyal.maxOffer)
        : (priceAmount * (100 - Number(loyal.discountPercent))) / 100
      : priceAmount;

    return {
      id: String(item.ID ?? index),
      title: packageText(item.extraGigTitle, "بسته ترافیک"),
      price: priceAfterDiscount,
      originalPrice: loyal ? priceAmount : packageNumber(item.showPrice),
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
        ...(loyal ? [`${loyal.discountPercent}% تخفیف`] : []),
        ...(packageFlag(item.isActiveDiscountCode) ? ["امکان استفاده از کد تخفیف"] : []),
        ...(packageFlag(item.packageLimitation) ? ["سقف خرید تکمیل شده"] : []),
      ],
    };
  });

  return (
    <PackageCatalog query={query} packages={packages} user={user} username={username}>
      <p className="text-xs leading-6 text-[#52759F]">
        ترافیک داخلی نیم‌بها محاسبه می‌شود. مبلغ‌ها بدون احتساب مالیات بر ارزش افزوده هستند.
      </p>
    </PackageCatalog>
  );
}