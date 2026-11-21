"use client";

import { useCallback, useMemo } from "react";
import { Progress } from "antd";
import { BatteryMedium, CalendarX } from "lucide-react";

import {
  chartCreditColor,
  chartServiceColor,
  chartPeriodChargeColor,
  chartAlarmColor,
  lang,
} from "@/lib/constants";
import { useUserInfo } from "@/hooks/useUserInfo";
import { useUserCreditInfo } from "@/hooks/useUserCreditInfo";
import { useUserServicesStore } from "@/stores/useUserServicesStore";
import {
  convertToPercent,
  serviceHasPerMonthCharge,
  dateDiffToCharge,
} from "@/lib/utils";
import { useServerInfo } from "@/hooks/useServerInfo";
import { useUserDailyUsageReport } from "@/hooks/useUserDailyUsageReport";

type RechargeInfo = {
  value: number;
  label: string;
};

export default function Charts() {
  const active = useUserServicesStore((state) => state.activeService);
  const username = active?.username ?? "";

  const userInfoQuery = useUserInfo(username);
  const creditInfoQuery = useUserCreditInfo(username);
  const serverInfoQuery = useServerInfo();

  const user = userInfoQuery.data?.ok ? userInfoQuery.data.data : undefined;
  const credit = creditInfoQuery.data?.ok
    ? creditInfoQuery.data.data
    : undefined;
  const system = serverInfoQuery.data?.ok
    ? serverInfoQuery.data.data
    : undefined;

  const currentDate = system?.georgianServerCurrentDate?.slice(0, -9);

  const { loginTimeFrom, loginTimeTo } = useMemo(() => {
    if (!currentDate) {
      return { loginTimeFrom: undefined, loginTimeTo: undefined };
    }

    const current = new Date(currentDate);
    const from = new Date(current);
    const to = new Date(current);

    from.setDate(current.getDate() - 30);
    to.setDate(current.getDate());

    const formatDate = (date: Date) =>
      `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

    return {
      loginTimeFrom: formatDate(from),
      loginTimeTo: formatDate(to),
    };
  }, [currentDate]);

  const dailyUsageReportQuery = useUserDailyUsageReport(
    username,
    loginTimeFrom!,
    loginTimeTo!,
  );
  const dailyUsage = dailyUsageReportQuery.data?.ok
    ? dailyUsageReportQuery.data.data
    : undefined;

  const total = useMemo(() => {
    const values = Object.values(dailyUsage ?? {});
    return values.reduce<number>((sum, value) => {
      const parsedValue = Number.parseFloat(String(value));
      return sum + (Number.isFinite(parsedValue) ? parsedValue : 0);
    }, 0);
  }, [dailyUsage]);

  const hasData = Boolean(user && credit && system);
  const isMonthlyService = serviceHasPerMonthCharge({
    serviceGroup: user?.serviceGroup,
  });

  const creditLabel = hasData
    ? isMonthlyService
      ? lang.chart.periodCreditTitle
      : lang.chart.creditTitle
    : "";

  const percentCreditRemaining = hasData
    ? user?.serviceType === "wifiMobilePishgaman"
      ? 100
      : convertToPercent({
          value: credit?.credit || 0,
          total: user?.serviceTotalTraffic
            ? Number.parseInt(user?.serviceTotalTraffic, 10) * 1024
            : 0,
        })
    : undefined;

  const percentDaysRemaining = hasData
    ? user?.serviceType === "wifiMobilePishgaman"
      ? 100
      : user?.isExpired || user?.remainedDays === null
        ? convertToPercent({
            value: 0,
            total: user?.totalServiceDays
              ? Number.parseInt(user?.totalServiceDays)
              : 0,
          })
        : user?.remainedDays === "0"
          ? convertToPercent({
              value: 1,
              total: user?.totalServiceDays
                ? Number.parseInt(user?.totalServiceDays)
                : 0,
            })
          : convertToPercent({
              value: user?.remainedDays
                ? Number.parseInt(user?.remainedDays)
                : 0,
              total: user?.totalServiceDays
                ? Number.parseInt(user?.totalServiceDays)
                : 0,
            })
    : undefined;

  const recharge: RechargeInfo = useMemo(() => {
    if (hasData)
      return dateDiffToCharge({
        currentDate: system?.georgianServerCurrentDate || "",
        nextChargeDate: user?.gorgianNextCharge || "",
      });
    return { value: 0, label: "-" };
  }, [hasData, system?.georgianServerCurrentDate, user?.gorgianNextCharge]);

  const percentDaysRemainingFormat = useCallback(() => {
    if (user?.remainedDays === null) {
      return (
        <div className="flex flex-col items-center text-center" dir="ltr">
          <p className="w-3/4 text-center text-xs leading-tight">شروع نشده</p>
        </div>
      );
    }

    if (user?.remainedDays === "0" && !user?.isExpired) {
      const remainingTime = dateDiffToCharge({
        currentDate: new Date(),
        nextChargeDate: user.gorgianServiceExpireDate,
      });

      return (
        <div className="flex flex-col items-center gap-2">
          <p className="text-xs">
            {`${remainingTime.value} ${remainingTime.label}`}
          </p>
        </div>
      );
    }

    if (user?.isExpired) {
      return (
        <div className="flex flex-col items-center gap-2">
          <CalendarX size={30} strokeWidth={1.25} />
          <p className="text-xs">اتمام سرویس</p>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center text-center">
        <p className="text-base">{user?.remainedDays}</p>
        <p className="text-sm">روز</p>
      </div>
    );
  }, [user]);

  const percentCreditRemainingFormat = useCallback(() => {
    if (percentCreditRemaining) {
      const remainingCredit = Number.parseInt(String(credit?.credit ?? 0), 10);

      return (
        <div className="flex flex-col items-center gap-1 text-xs" dir="ltr">
          {remainingCredit >= 1024 ? (
            <>
              <p className="pt-1 text-base font-medium">
                {(remainingCredit / 1024).toFixed(1)}
              </p>
              <p>گیگابایت</p>
            </>
          ) : (
            <>
              <p>{remainingCredit.toLocaleString()}</p>
              <p>مگابایت</p>
            </>
          )}
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center gap-2">
        <BatteryMedium size={30} strokeWidth={1.25} />
        <p className="text-xs">اتمام ترافیک</p>
      </div>
    );
  }, [percentCreditRemaining, credit]);

  const percentRemindDaysToChargeFormat = useCallback(
    () => (
      <div className="flex flex-col items-center gap-1 text-xs" dir="ltr">
        <p className="pt-1 text-base font-medium">
          {recharge.value.toFixed(0)}
        </p>
        <p>{recharge.label}</p>
      </div>
    ),
    [recharge],
  );

  if (!hasData) {
    return (
      <div className="flex min-h-40 flex-col justify-center gap-8 rounded-xl p-4 shadow-sm">
        <div className="flex items-center justify-center gap-4 md:justify-around">
          <div className="h-24 w-24 animate-pulse rounded-full bg-muted" />
          <div className="h-28 w-28 animate-pulse rounded-full bg-muted" />
          <div className="h-24 w-24 animate-pulse rounded-full bg-muted md:hidden" />
        </div>
        <div className="hidden h-20 w-full animate-pulse rounded-lg bg-muted md:block" />
      </div>
    );
  }

  const serviceProgressColor = percentDaysRemaining
    ? chartServiceColor
    : chartAlarmColor;

  const creditProgressColor = percentCreditRemaining
    ? chartCreditColor
    : chartAlarmColor;

  const periodChargePercent = convertToPercent({
    value: recharge.value,
    total: recharge.label.includes("روز") ? 30 : 1000,
  });

  return (
    <section className="w-full">
      {/* Mobile and tablet layout */}
      <div
        className={`grid ${
          isMonthlyService ? "grid-cols-3" : "grid-cols-2"
        } items-start justify-items-center gap-0  md:hidden`}
      >
        <div className="flex min-w-0 flex-col items-center">
          <div className="origin-top scale-[0.82] sm:scale-90">
            <Progress
              type="dashboard"
              percent={percentDaysRemaining || undefined}
              format={percentDaysRemainingFormat}
              strokeColor={serviceProgressColor}
              status={percentDaysRemaining ? "normal" : "exception"}
              size={120}
            />
          </div>
          <p className="-mt-7 text-center text-xs font-medium">
            {lang.chart.serviceTitle}
          </p>
        </div>

        <div className="flex min-w-0 flex-col items-center">
          <div className="origin-top scale-[0.82] sm:scale-90">
            <Progress
              type="dashboard"
              percent={percentCreditRemaining || undefined}
              format={percentCreditRemainingFormat}
              strokeColor={creditProgressColor}
              status={percentCreditRemaining ? "normal" : "exception"}
              size={140}
            />
          </div>
          <p className="-mt-7 text-center text-xs font-medium">{creditLabel}</p>
        </div>

        {isMonthlyService && (
          <div className="flex min-w-0 flex-col items-center">
            <div className="origin-top scale-[0.82] sm:scale-90">
              <Progress
                type="dashboard"
                percent={periodChargePercent || undefined}
                format={percentRemindDaysToChargeFormat}
                strokeColor={chartPeriodChargeColor}
                status="normal"
                size={120}
              />
            </div>
            <p className="-mt-7 text-center text-xs font-medium">
              {lang.chart.periodChargeLeftTitle}
            </p>
          </div>
        )}
      </div>

      {/* Desktop layout */}
      <div className="hidden w-full flex-wrap items-center justify-around gap-6 md:flex">
        <div className="flex flex-col items-center text-center">
          <p className="pb-2 text-sm">{creditLabel}</p>
          <Progress
            type="dashboard"
            percent={percentCreditRemaining || undefined}
            format={percentCreditRemainingFormat}
            strokeColor={creditProgressColor}
            status={percentCreditRemaining ? "normal" : "exception"}
          />
        </div>

        <div className="flex flex-col items-center text-center">
          <p className="pb-2 text-sm">{lang.chart.serviceTitle}</p>
          <Progress
            type="dashboard"
            percent={percentDaysRemaining || undefined}
            format={percentDaysRemainingFormat}
            strokeColor={serviceProgressColor}
            status={percentDaysRemaining ? "normal" : "exception"}
          />
        </div>

        <div className="flex w-full flex-col gap-2">
          {isMonthlyService ? (
            <div className="flex flex-wrap items-center justify-center gap-2 rounded-lg bg-body p-3">
              <p className="text-sm font-medium">شارژ مجدد ماهیانه:</p>
              <p className="text-sm font-medium">
                {recharge.value.toFixed(0) || ""}
              </p>
              <small className="text-xs font-light">{recharge.label}</small>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-2 rounded-lg bg-muted/50 p-3">
              <p className="text-xs">آی پی شما:</p>
              {user?.onlineStatus ? (
                <p className="text-sm font-medium">{user?.remoteIp}</p>
              ) : (
                <p className="text-sm text-muted-foreground">آفلاین</p>
              )}
            </div>
          )}
          <div className="rounded-lg bg-[#F3F7FE] p-3 text-center">
            <p className="mb-3 text-sm font-medium">مصرف 30 روز گذشته</p>

            <div className="flex items-center justify-evenly">
              <div className="text-sm font-light">
                <p>مجموع مصرف</p>
                <p className="font-medium" dir="ltr">
                  {total >= 1 ? total.toFixed(1) : (total * 1024).toFixed(1)}{" "}
                  <small>{total >= 1 ? "GB" : "MB"}</small>
                </p>
              </div>

              <div className="h-7 w-px bg-border" />

              <div className="text-sm font-light">
                <p>میانگین روزانه</p>
                <p className="font-medium" dir="ltr">
                  {total >= 1
                    ? (total / 30).toFixed(1)
                    : Math.round((total * 1024) / 30)}{" "}
                  <small>{total >= 1 ? "GB" : "MB"}</small>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
