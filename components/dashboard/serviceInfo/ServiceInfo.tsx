"use client";

import {
  AlertCircle,
  CalendarCheck,
  CalendarX,
  RefreshCw,
  Target,
  UserRound,
} from "lucide-react";

import type { UserCreditInfoResponse } from "@/actions/creditInfoAction";
import type { UserInfoResponse } from "@/actions/userInfoAction";

import BandWidthGaget from "./gagets/bandWidth";
import FreeNightGaget from "./gagets/freeNightGaget";
import ReserveServiceGaget from "./gagets/reserveServiceGaget";
import ReserveTrafficGaget from "./gagets/reserveTrafficGaget";
import SparklerGaget from "./gagets/sparklerGaget";
import StaticIpGaget from "./gagets/staticIpGaget";

type ServiceInfoProps = {
  user?: UserInfoResponse | null;
  credit?: UserCreditInfoResponse | null;
  isLoading?: boolean;
  isCreditLoading?: boolean;
  error?: string;
  creditError?: string;
  onRetry?: () => void;
};

function formatDate(value: string | null | undefined, fallback: string) {
  const date = value
    ?.trim()
    .match(/^(\d{4}[/-]\d{1,2}[/-]\d{1,2})(?:\s*[-T]?\s*(\d{1,2}:\d{2}))?/);
  if (!date) return fallback;
  return date[2] ? `${date[1]} - ${date[2]}` : date[1];
}

export default function ServiceInfo({
  user,
  credit,
  isLoading = false,
  isCreditLoading = false,
  error,
  creditError,
  onRetry,
}: ServiceInfoProps) {
  const panelClass =
    "h-full min-w-0 rounded-2xl border border-[#E4ECF7] bg-white p-4 text-[#0A2540] shadow-sm sm:p-5";

  if (!user && isLoading) {
    return (
      <section
        dir="rtl"
        aria-label="اطلاعات سرویس"
        aria-busy="true"
        className={panelClass}
      >
        <span role="status" className="sr-only">
          در حال دریافت اطلاعات سرویس
        </span>
        <div aria-hidden="true" className="space-y-4 motion-safe:animate-pulse">
          <div className="h-6 w-2/3 rounded-lg bg-[#EAF2FF]" />
          <div className="h-20 rounded-xl bg-[#F3F7FE]" />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="h-28 rounded-xl bg-[#F3F7FE]" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section
        dir="rtl"
        aria-label="اطلاعات سرویس"
        className={`${panelClass} flex flex-col items-center justify-center gap-3 py-8 text-center`}
      >
        <AlertCircle size={28} className="text-[#52759F]" aria-hidden="true" />
        <h2 className="text-sm font-semibold">اطلاعات سرویس در دسترس نیست</h2>
        <p
          role={error ? "alert" : "status"}
          className="max-w-md text-xs leading-6 text-[#52759F]"
        >
          {error || "اطلاعاتی برای این اشتراک دریافت نشده است."}
        </p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#D8E5F8] px-4 text-xs font-medium text-[#0C6FFF] transition-colors hover:bg-[#EAF2FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C6FFF]"
          >
            <RefreshCw size={15} aria-hidden="true" />
            تلاش دوباره
          </button>
        )}
      </section>
    );
  }

  const isMobileService = user.serviceType === "wifiMobilePishgaman";
  const hasNotStarted =
    user.remainedDays == null ||
    user.serviceStartDate?.trim() === "undefined -";

  const details = [
    {
      label: "شناسه سرویس:",
      icon: UserRound,
      value: user.netAccUsername?.trim() || "—",
    },
    ...(!isMobileService
      ? [
          {
            label: "شروع سرویس:",
            icon: CalendarCheck,
            value: formatDate(
              user.serviceStartDate,
              hasNotStarted ? "شروع نشده" : "نامشخص",
            ),
          },
        ]
      : []),
    {
      label: "پایان سرویس:",
      icon: CalendarX,
      value: formatDate(user.serviceExpireDate, "نامشخص"),
    },
  ];

  return (
    <section
      dir="rtl"
      aria-label="اطلاعات سرویس"
      className={`${panelClass} flex flex-col gap-4`}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF2FF] text-[#0C6FFF]">
            <Target size={23} strokeWidth={1.5} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="mb-1 text-[13px] text-[#52759F]">سرویس اینترنت شما</p>
            <h2 className="break-words text-sm font-semibold leading-6 sm:text-base">
              {user.serviceTitle?.trim() || "سرویس اینترنت"}
            </h2>
          </div>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${user.onlineStatus ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}
        >
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full ${user.onlineStatus ? "bg-emerald-500" : "bg-slate-400"}`}
          />
          {user.onlineStatus ? "آنلاین" : "آفلاین"}
        </span>
      </header>

      <dl className="grid gap-3 rounded-xl bg-[#F3F7FE] p-3 sm:grid-cols-3">
        {details.map(({ label, icon: Icon, value }) => (
          <div key={label} className="flex min-w-0 items-start gap-2">
            <Icon
              size={17}
              strokeWidth={1.5}
              className="mt-0.5 shrink-0 text-[#52759F]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1 flex gap-2">
              <dt className="text-[13px] leading-5 text-[#52759F]">{label}</dt>
              <dd className="mt-0.5 break-words text-sm font-medium leading-5">
                <bdi>{value}</bdi>
              </dd>
            </div>
          </div>
        ))}
      </dl>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
        {!isMobileService && (
          <>
            <ReserveServiceGaget
              key={"reserve:" + user.netAccUsername}
              user={user}
            />
            <ReserveTrafficGaget
              user={user}
              credit={credit}
              isLoading={isCreditLoading}
              error={creditError}
            />
            <SparklerGaget
              key={"sparkler:" + user.netAccUsername}
              user={user}
              credit={credit}
              isLoading={isCreditLoading}
              error={creditError}
            />
            <StaticIpGaget
              key={"static-ip:" + user.netAccUsername}
              user={user}
            />
            <FreeNightGaget user={user} />
          </>
        )}
        <BandWidthGaget user={user} />
      </div>
      {creditError && onRetry && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 text-xs text-amber-700"
        >
          <span>اطلاعات ترافیک دریافت نشد.</span>
          <button
            type="button"
            onClick={onRetry}
            className="min-h-10 rounded-lg px-3 text-[#0C6FFF] hover:bg-[#EAF2FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C6FFF]"
          >
            تلاش دوباره
          </button>
        </div>
      )}
    </section>
  );
}

export function MobileServiceInfo({
  user,
  isLoading = false,
  error,
  onRetry,
}: ServiceInfoProps) {
  const panelClass =
    " min-w-0 rounded-2xl border border-[#E4ECF7] bg-white p-4 text-[#0A2540] md:shadow-sm sm:p-5";

  if (!user && isLoading) {
    return (
      <section
        dir="rtl"
        aria-label="اطلاعات سرویس"
        aria-busy="true"
        className={panelClass}
      >
        <span role="status" className="sr-only">
          در حال دریافت اطلاعات سرویس
        </span>
        <div aria-hidden="true" className="space-y-4 motion-safe:animate-pulse">
          <div className="h-6 w-2/3 rounded-lg bg-[#EAF2FF]" />
          <div className="h-20 rounded-xl bg-[#F3F7FE]" />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="h-28 rounded-xl bg-[#F3F7FE]" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section
        dir="rtl"
        aria-label="اطلاعات سرویس"
        className={`${panelClass} flex flex-col items-center justify-center gap-3 py-8 text-center`}
      >
        <AlertCircle size={28} className="text-[#52759F]" aria-hidden="true" />
        <h2 className="text-sm font-semibold">اطلاعات سرویس در دسترس نیست</h2>
        <p
          role={error ? "alert" : "status"}
          className="max-w-md text-xs leading-6 text-[#52759F]"
        >
          {error || "اطلاعاتی برای این اشتراک دریافت نشده است."}
        </p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#D8E5F8] px-4 text-xs font-medium text-[#0C6FFF] transition-colors hover:bg-[#EAF2FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C6FFF]"
          >
            <RefreshCw size={15} aria-hidden="true" />
            تلاش دوباره
          </button>
        )}
      </section>
    );
  }

  const isMobileService = user.serviceType === "wifiMobilePishgaman";
  const hasNotStarted =
    user.remainedDays == null ||
    user.serviceStartDate?.trim() === "undefined -";

  const details = [
    ...(!isMobileService
      ? [
          {
            label: "شروع :",
            icon: CalendarCheck,
            value: formatDate(
              user.serviceStartDate,
              hasNotStarted ? "شروع نشده" : "نامشخص",
            ).split("-")[0],
          },
        ]
      : []),
    {
      label: "پایان :",
      icon: CalendarX,
      value: formatDate(user.serviceExpireDate, "نامشخص"),
    },
  ];

  return (
    <section
      dir="rtl"
      aria-label="اطلاعات سرویس"
      className={`${panelClass} flex flex-col gap-4`}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="min-w-0">
            <p className="mb-1 text-[13px] text-[#52759F]">سرویس اینترنت شما</p>
            <h2 className="break-words text-sm font-semibold leading-6 sm:text-base">
              {user.serviceTitle?.trim() || "سرویس اینترنت"}
            </h2>
          </div>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${user.onlineStatus ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}
        >
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full ${user.onlineStatus ? "bg-emerald-500" : "bg-slate-400"}`}
          />
          {user.onlineStatus ? "آنلاین" : "آفلاین"}
        </span>
      </header>

      <dl className="grid grid-cols-2 gap-3 rounded-xl bg-[#F3F7FE] p-3 sm:grid-cols-3">
        {details.map(({ label, icon: Icon, value }) => (
          <div key={label} className="flex min-w-0 items-start gap-2">
            <div className="min-w-0 flex-1 flex gap-2">
              <dt className="text-[13px] leading-5 text-[#52759F]">{label}</dt>
              <dd className="mt-0.5 break-words text-sm font-medium leading-5">
                <bdi>{value}</bdi>
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}
