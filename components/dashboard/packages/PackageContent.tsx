"use client";

import Link from "next/link";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import { useUserInfo } from "@/hooks/useUserInfo";
import BandwidthUpgrade from "./bandwidthUpgrade/bandwidthUpgrade";
import FreeNight from "./freeNight/freeNight";
import Loading from "./loading";
import { PackageEmpty, PackageError } from "./PackageFeedback";
import { getPackageHref, type PackageKind } from "./packageRoutes";
import { packageMeasure, packageText } from "./packageUtils";
import ServicePackages from "./servicePackages/servicePackages";
import SparklerPackages from "./sparklerPackages/sparklerPackages";
import StaticIpPackages from "./staticIpPackages/staticIpPackages";
import TrafficPackages from "./trafficPackages/trafficPackages";

function restriction(kind: PackageKind, user: UserInfoResponse) {
  if (user.serviceType === "wifiMobilePishgaman" && kind !== "traffic") {
    return "کاربران وای فای موبایل فقط مجاز به خرید ترافیک هستند.";
  }
  if (user.customerServiceType === "3" && kind !== "service") {
    return "این بسته‌ها برای مشترکین پهنای باند نامحدود قابل استفاده نیستند.";
  }
  if (user.isExpired && kind !== "service") {
    return "پیش از خرید، سرویس خود را تمدید کنید.";
  }
  if (kind === "freenight" && user.freeNightStatus) {
    return "سرویس شما دارای رایگان شبانه فعال است.";
  }
}

function Catalog({
  kind,
  user,
  username,
}: {
  kind: PackageKind;
  user: UserInfoResponse;
  username: string;
}) {
  switch (kind) {
    case "traffic":
      return <TrafficPackages user={user} username={username} />;
    case "service":
      return <ServicePackages user={user} username={username} />;
    case "sparkler":
      return <SparklerPackages user={user} username={username} />;
    case "staticIp":
      return <StaticIpPackages user={user} username={username} />;
    case "freenight":
      return <FreeNight username={username} user={user} />;
    case "bandwidth":
      return <BandwidthUpgrade username={username} user={user} />;
  }
}

export default function PackageContent({
  username,
  kind,
}: {
  username: string;
  kind: PackageKind;
}) {
  const query = useUserInfo(username);
  const user = query.data?.ok ? query.data.data : undefined;
  if (!user) {
    return query.isPending ? (
      <Loading />
    ) : (
      <PackageError
        message={query.error || "اطلاعات اشتراک در دسترس نیست."}
        onRetry={() => {
          void query.refetch();
        }}
      />
    );
  }

  const message = restriction(kind, user);
  const needsProvider =
    kind === "traffic" || kind === "service" || kind === "sparkler";
  return (
    <div className="space-y-3" dir="rtl">
      {message ? (
        <>
          <PackageEmpty description={message} />
          {user.isExpired &&
            user.serviceType !== "wifiMobilePishgaman" &&
            kind !== "service" && (
              <Link
                href={getPackageHref(username, "service")}
                className="inline-flex min-h-10 items-center rounded-lg bg-[#0C6FFF] px-4 text-sm font-medium text-white"
              >
                تمدید سرویس
              </Link>
            )}
        </>
      ) : needsProvider &&
        (!user.serviceType ||
          !user.providerID ||
          (kind === "traffic" && !user.intUserID)) ? (
        <PackageError
          message="اطلاعات لازم برای دریافت بسته‌های این اشتراک کامل نیست."
          onRetry={() => {
            void query.refetch();
          }}
        />
      ) : (
        <Catalog kind={kind} user={user} username={username} />
      )}
    </div>
  );
}
