"use client";

import { useState } from "react";
import { Button } from "antd";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import { useActiveSparklerPackages } from "@/hooks/useActiveSparklerPackages";
import PackageCatalog from "../PackageCatalog";
import { getPackagePayment } from "../paymentModal/paymentTypes";
import {
  packageFlag,
  packageMeasure,
  packageNumber,
  packageRecords,
} from "../packageUtils";
import SparklerlawsModal from "./sparklerlawsModal";

export default function SparklerPackages({
  user,
  username,
}: {
  user: UserInfoResponse;
  username: string;
}) {
  const [isOpenModal, setIsOpenModal] = useState(false);
  const query = useActiveSparklerPackages(user.serviceType, user.providerID);
  const records = packageRecords(query.data?.ok ? query.data.data : null).sort(
    (a, b) => (packageNumber(a.traffic) ?? 0) - (packageNumber(b.traffic) ?? 0),
  );
  const packages = records.map((item, index) => ({
    id: String(item.ID ?? index),
    title: `فشفشه ${packageMeasure(item.traffic, "گیگابایت", 1024)}`,
    price: packageNumber(item.price),
    originalPrice: packageNumber(item.showPrice),
    payment: getPackagePayment("sparkler", user, item),
    details: [
      {
        label: "ترافیک",
        value: packageMeasure(item.traffic, "گیگابایت", 1024),
      },
      { label: "اعتبار", value: packageMeasure(item.validityTime, "روز") },
    ],
    badges: packageFlag(item.isActiveDiscountCode)
      ? ["امکان استفاده از کد تخفیف"]
      : [],
  }));

  return (
    <PackageCatalog
      query={query}
      packages={packages}
      user={user}
      username={username}
    >
      {query.data && query.data.ok ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs leading-6 text-[#52759F]">
              مبلغ‌ها بدون احتساب مالیات بر ارزش افزوده هستند.
            </p>
            <Button size="small" onClick={() => setIsOpenModal(true)}>
              قوانین فشفشه
            </Button>
          </div>
          <SparklerlawsModal
            isOpenModal={isOpenModal}
            setIsOpenModal={setIsOpenModal}
          />
        </>
      ) : null}
    </PackageCatalog>
  );
}
