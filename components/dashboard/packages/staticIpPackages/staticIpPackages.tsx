"use client";

import { Alert } from "antd";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import { useActiveStaticIpPackages } from "@/hooks/useActiveStaticIpPackages";
import { useUserStaticIpInfo } from "@/hooks/useUserStaticIpInfo";
import IPInformation from "../../operations/info/ip";
import PackageCatalog from "../PackageCatalog";
import { getPackagePayment } from "../paymentModal/paymentTypes";
import { PackageEmpty, PackageError } from "../PackageFeedback";
import { packageMeasure, packageNumber, packageRecords } from "../packageUtils";

export default function StaticIpPackages({
  user,
  username,
}: {
  user: UserInfoResponse;
  username: string;
}) {
  const query = useActiveStaticIpPackages();
  const ipQuery = useUserStaticIpInfo(username);
  const ip = ipQuery.data?.ok ? ipQuery.data.data : undefined;
  const ipError = ipQuery.isError
    ? ipQuery.error.message
    : ipQuery.data && !ipQuery.data.ok
      ? ipQuery.data.message
      : undefined;
  const hasIpClass = ip?.hasStaticIpClass ?? Boolean(ip?.staticIpClass?.trim());
  const records = packageRecords(query.data?.ok ? query.data.data : null).sort(
    (a, b) =>
      (packageNumber(a.requestIpTime) ?? 0) -
      (packageNumber(b.requestIpTime) ?? 0),
  );
  const packages = records.map((item, index) => ({
    id: String(item.requestIpTime ?? index),
    title: `آی پی ثابت ${packageMeasure(item.requestIpTime, "ماهه")}`,
    price: packageNumber(item.realPrice),
    payment: getPackagePayment("staticIp", user, item),
    details: [
      { label: "مدت", value: packageMeasure(item.requestIpTime, "ماه") },
      { label: "تعداد", value: "یک آی پی ثابت" },
    ],
  }));

  return (
    <div className="space-y-3">
      {(ip?.hasStaticIp ?? user.hasStaticIp) && (
        <div className="rounded-2xl border border-[#E4ECF7] bg-white p-4">
          <IPInformation user={user} staticIp={ip} />
        </div>
      )}
      {ipError && (
        <PackageError
          message={ipError}
          onRetry={() => {
            void ipQuery.refetch();
          }}
        />
      )}
      {hasIpClass ? (
        <PackageEmpty description="شما دارای کلاس آی پی هستید. برای خرید با واحد فروش تماس بگیرید." />
      ) : (
        <PackageCatalog
          query={query}
          packages={packages}
          user={user}
          username={username}
        >
          <Alert
            type="info"
            showIcon
            description="برای خرید کلاس IP با واحد فروش تماس بگیرید."
            style={{ marginBottom: "1rem" }}
          />
        </PackageCatalog>
      )}
    </div>
  );
}
