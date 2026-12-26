"use client";

import { useState } from "react";
import { Segmented, Tabs } from "antd";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import { useActiveServicePackages } from "@/hooks/useActiveServicePackages";
import PackageCatalog from "../PackageCatalog";
import { getPackagePayment } from "../paymentModal/paymentTypes";
import {
  packageFlag,
  packageMeasure,
  packageNumber,
  packageNumberFormat,
  packageRecords,
  packageText,
} from "../packageUtils";
import type {
  ActiveServicePackageResponse,
  PackageRecord,
} from "@/actions/servicePackages";
import type { LoyaltyDiscountInfo } from "@/actions/loyaltyDiscountAction";

function findLoyaltyDiscount(
  pkg: PackageRecord,
  loyaltyList: LoyaltyDiscountInfo[],
): LoyaltyDiscountInfo | null {
  for (const loyal of loyaltyList) {
    if (loyal.saleType !== ",108," && loyal.saleType !== ",144,") continue;
    let isDiscountForThisPackage = false;
    if (loyal.packageCategories === ",all,") {
      isDiscountForThisPackage = true;
    } else {
      for (const cat of loyal.packageCategories.split(",")) {
        if (String(pkg.serviceCategory ?? "").includes(cat)) {
          isDiscountForThisPackage = true;
        }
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

function priceAfterDiscount(
  price: number,
  loyal: LoyaltyDiscountInfo,
): number {
  const discountPercent = Number(loyal.discountPercent);
  const maxOffer = Number(loyal.maxOffer);
  return (price * discountPercent) / 100 > maxOffer
    ? price - maxOffer
    : (price * (100 - discountPercent)) / 100;
}
import { useOpinionServicePackages } from "@/hooks/useOpinionServicePackages";
import { useExpireUserServicePackages } from "@/hooks/useExpireUserServicePackages";
import { useUserLoyalityDiscountInfo } from "@/hooks/useUserLoyalityDiscountInfo";

type ServicePackagesProps = {
  user: UserInfoResponse;
  username: string;
};

function groupServicePackages(
  records: ActiveServicePackageResponse,
  user: UserInfoResponse,
) {
  const isAdsl = user.serviceType.startsWith("adsl");
  const offers: PackageRecord[] = [];
  const festival: PackageRecord[] = filterFestivalPackages(user, records);
  const bronze: PackageRecord[] = [];
  const silver: PackageRecord[] = [];
  const highVolumeSilver: PackageRecord[] = [];
  const other: PackageRecord[] = [];
  const regularCategories: Partial<Record<number, PackageRecord[]>> = {
    1: bronze,
    2: silver,
    ...(isAdsl ? { 4: highVolumeSilver } : {}),
  };

  for (const item of records) {
    if (packageFlag(item.isOffer)) offers.push(item);

    const status = packageNumber(item.serviceStatus);
    if (status === 5) continue;
    if (status === 4 || packageFlag(item.isForFestival)) {
      festival.push(item);
      continue;
    }

    const category = packageNumber(item.serviceCategory);
    const packages = regularCategories[category ?? 0] ?? other;
    packages.push(item);
  }

  return [
    { key: "offers", label: "پیشنهادی", records: offers },
    { key: "festival", label: "جشنواره", records: festival },
    { key: "bronze", label: "برنزی", records: bronze },
    {
      key: "silver",
      label: isAdsl ? "نقره‌ای کم‌حجم" : "نقره‌ای",
      records: silver,
    },
    {
      key: "high-volume-silver",
      label: "نقره‌ای پرحجم",
      records: highVolumeSilver,
    },
    { key: "other", label: "سایر بسته‌ها", records: other },
  ].filter((group) => group.records.length > 0);
}

function compareServicePackages(a: PackageRecord, b: PackageRecord) {
  return (
    (packageNumber(a.validityTime) ?? 0) -
      (packageNumber(b.validityTime) ?? 0) ||
    (packageNumber(a.bandWidth) ?? 0) - (packageNumber(b.bandWidth) ?? 0)
  );
}

//فیلتر بسته ها براساس پارامترهای تعریف شده توسط کمپانی
function filterPackages(
  user: UserInfoResponse,
  services: PackageRecord[],
): PackageRecord[] {
  //adsl
  if (user.serviceType === "adslPishgaman") {
    return services
      .filter((item) => item.serviceStatus !== "4")
      .filter((item) => item.serviceStatus !== "5")
      .filter((item) => item.tciCentersID.includes("," + user.tciID + ","));
  }

  //wireless
  if (user.serviceType === "wirelessPishgaman") {
    //نوع استفاده - تجاری و خانگی
    if (user.useType) {
      return services
        .filter((item) => item.serviceStatus !== "4")
        .filter((item) => item.serviceStatus !== "5")
        .filter((item) =>
          item.wirelessAntennasID.includes("," + user.wirelessAntennas + ","),
        )
        .filter((item) => item.useType.includes("," + user.useType + ","));
    } else {
      return services
        .filter((item) => item.serviceStatus !== "4")
        .filter((item) => item.serviceStatus !== "5")
        .filter((item) =>
          item.wirelessAntennasID.includes("," + user.wirelessAntennas + ","),
        );
    }
  }

  return [];
}

function filterFestivalPackages(
  user: UserInfoResponse,
  services: PackageRecord[],
): PackageRecord[] {
  //adsl
  if (user.serviceType === "adslPishgaman") {
    return services
      .filter((item) => item.serviceStatus === "4")
      .filter((item) => item.tciCentersID.includes("," + user.tciID + ","));
  }

  //wireless
  if (user.serviceType === "wirelessPishgaman") {
    return services
      .filter((item) => item.serviceStatus === "4")
      .filter((item) =>
        item.wirelessAntennasID.includes("," + user.wirelessAntennas + ","),
      );
  }

  return [];
}

export default function ServicePackages({
  user,
  username,
}: ServicePackagesProps) {
  //سرویس های فعال
  const activeServiceQuery = useActiveServicePackages(
    user.intUserID,
    "renewService",
    user.serviceType,
    user.providerID,
  );

  //سرویس پیشنهادی
  const opinionServiceQuery = useOpinionServicePackages(
    user.intUserID,
    user.serviceType,
    user.providerID,
  );

  //سرویس ویيژه کاربر منقضی
  const expireUserServiceQuery = useExpireUserServicePackages(
    user.intUserID,
    user.serviceType,
    user.providerID,
  );

  //تخفیف لحظه ای
  const nationalCode =
    String(user.personType) === "1" ? user.nationalCode : user.companyNationalID;

  const loyaltyQuery = useUserLoyalityDiscountInfo({
    nationalCode: nationalCode ?? "",
    serviceType: user.serviceType,
    intUserID: Number(user.intUserID),
  });

  const loyaltyList = (loyaltyQuery.data?.ok ? loyaltyQuery.data.data : null) ?? [];

  const activePackages = activeServiceQuery.data?.ok
    ? filterPackages(user, activeServiceQuery.data.data || [])
    : [];

  const opinionPackages = opinionServiceQuery.data?.ok
    ? opinionServiceQuery.data.data || []
    : [];

  const expireUserPackages = expireUserServiceQuery.data?.ok
    ? expireUserServiceQuery.data.data || []
    : [];

  const groups = groupServicePackages(
    packageRecords([
      ...activePackages,
      ...opinionPackages,
      ...expireUserPackages,
    ]),
    user,
  );

  if (
    !groups.length ||
    activeServiceQuery.isPending ||
    activeServiceQuery.isError
  ) {
    return (
      <PackageCatalog
        query={activeServiceQuery}
        packages={[]}
        user={user}
        username={username}
      />
    );
  }

  return (
    <Tabs
      destroyOnHidden
      items={groups.map(({ key, label, records }) => ({
        key,
        label,
        children: (
          <ServicePackageGroup
            query={activeServiceQuery}
            records={
              key === "offers" ? records : records.sort(compareServicePackages)
            }
            user={user}
            username={username}
            loyaltyList={loyaltyList}
          />
        ),
      }))}
      centered={
        user.serviceType === "wirelessPishgaman" ||
        user.serviceType === "adslPishgaman"
      }
    />
  );
}

function ServicePackageGroup({
  query,
  records,
  user,
  username,
  loyaltyList,
}: ServicePackagesProps & {
  query: ReturnType<typeof useActiveServicePackages>;
  records: PackageRecord[];
  loyaltyList: LoyaltyDiscountInfo[];
}) {
  const [duration, setDuration] = useState("all");
  const durations = [
    ...new Set(records.map((item) => packageNumber(item.validityTime))),
  ]
    .filter((value): value is number => value !== null && value > 0)
    .sort((a, b) => a - b);
  const activeDuration = durations.some((value) => String(value) === duration)
    ? duration
    : "all";
  const packages = records
    .filter(
      (item) =>
        activeDuration === "all" ||
        String(packageNumber(item.validityTime)) === activeDuration,
    )
    .map((item, index) => {
      const loyal = findLoyaltyDiscount(item, loyaltyList);
      const priceAmount = packageNumber(item.price) ?? 0;
      return {
        id: String(item.ID ?? index),
        title: packageText(
          item.title,
          `سرویس ${packageMeasure(item.bandWidth, "مگابیت", 1024)}`,
        ),
        price: loyal ? priceAfterDiscount(priceAmount, loyal) : priceAmount,
        originalPrice: loyal ? priceAmount : packageNumber(item.showPrice),
      payment: getPackagePayment("service", user, item),
      details: [
        { label: "مدت سرویس", value: packageMeasure(item.validityTime, "ماه") },
        {
          label: "سرعت",
          value: packageMeasure(item.bandWidth, "مگابیت بر ثانیه", 1024),
        },
        {
          label: String(item.serviceGroup ?? "").includes("-PM-")
            ? "ترافیک ماهیانه"
            : "ترافیک",
          value: packageMeasure(item.traffic, "گیگابایت"),
        },
        ...(item.additionalServices === "supportLevel-B" ||
        item.additionalServices === "supportLevel-C"
          ? [
              {
                label: "پشتیبانی",
                value:
                  item.additionalServices === "supportLevel-B"
                    ? "سطح B"
                    : "سطح C",
              },
            ]
          : []),
      ],
      badges: [
        ...(packageFlag(item.isOffer) ? ["پیشنهادی"] : []),
        ...(packageFlag(item.isForFestival) ? ["جشنواره"] : []),
        ...(loyal ? [`${loyal.discountPercent}% تخفیف`] : []),
        ...(packageFlag(item.isActiveDiscountCode)
          ? ["امکان استفاده از کد تخفیف"]
          : []),
      ],
      };
    });

  return (
    <PackageCatalog
      query={query}
      packages={packages}
      user={user}
      username={username}
    >
      {durations.length > 1 && (
        <div className="scrollbar-hide max-w-full overflow-x-auto">
          <Segmented<string>
            aria-label="مدت سرویس"
            block
            style={{ maxWidth: "800px", margin: "0 auto" }}
            value={activeDuration}
            onChange={setDuration}
            options={[
              { label: "همه", value: "all" },
              ...durations.map((value) => ({
                label: `${packageNumberFormat.format(value)} ماهه`,
                value: String(value),
              })),
            ]}
          />
        </div>
      )}
      <p className="text-xs leading-6 text-[#52759F]">
        مبلغ‌ها بدون احتساب مالیات بر ارزش افزوده هستند.
      </p>
    </PackageCatalog>
  );
}
