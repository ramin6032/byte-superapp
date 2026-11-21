"use client";

import { Badge, Progress } from "antd";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import type { UserCreditInfoResponse } from "@/actions/creditInfoAction";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import {
  activeGap,
  activeStrokeWidth,
  circleGagetSize,
  gap,
  stepsCount,
  strokeColor,
  strokeWidth,
  trailColor,
} from "@/lib/constants";

export type UserGagetProps = { user: UserInfoResponse };

export type CreditGagetProps = {
  credit?: UserCreditInfoResponse | null;
  user: UserInfoResponse;
  isLoading?: boolean;
  error?: string;
};

type GagetProps = {
  label: string;
  icon: LucideIcon;
  iconSize?: number;
  value: string;
  unit?: string;
  unitBelow?: boolean;
  detail?: string;
  percent?: number;
  segmented?: boolean;
  active?: boolean;
  isLoading?: boolean;
  onClick?: () => void;
  opensDialog?: boolean;
  badgeCount?: number;
  format?: ReactNode;
  buttonLabel: string;
  disabled?: boolean;
};

export const numberFormat = new Intl.NumberFormat("fa-IR", {
  maximumFractionDigits: 1,
});

export function numericValue(value: unknown): number | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  if (String(value).trim() === "") return null;
  const parsed = Number(String(value).replaceAll(",", ""));
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

export function percentage(value: number | null, total: number | null) {
  if (value === null || total === null || total <= 0) return 0;
  return Math.min(100, Math.max(0, (value / total) * 100));
}

export function reserveItems(value: unknown): unknown[] | undefined {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string") return undefined;
  try {
    const reserves: unknown = JSON.parse(value);
    return Array.isArray(reserves) ? reserves : undefined;
  } catch {
    return undefined;
  }
}

export function reserveCount(value: unknown): number | undefined {
  return reserveItems(value)?.length;
}

export function recordValue(
  value: unknown,
): Record<string, unknown> | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

export function textValue(value: unknown, fallback = "نامشخص") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

export default function Gaget({
  label,
  icon: Icon,
  iconSize = 30,
  value,
  unit,
  unitBelow = false,
  detail,
  percent = 0,
  segmented = false,
  active = false,
  isLoading = false,
  onClick,
  opensDialog = false,
  badgeCount,
  format,
  buttonLabel,
  disabled,
}: GagetProps) {
  const progress = Number.isFinite(percent)
    ? Math.min(100, Math.max(0, percent))
    : 0;
  const Container = onClick ? "button" : "div";

  return (
    <Container
      {...(onClick
        ? { type: "button" as const, onClick, disabled: isLoading }
        : {})}
      aria-haspopup={onClick && opensDialog ? "dialog" : undefined}
      aria-label={[label, value, unit].filter(Boolean).join(" ")}
      className={`relative mx-auto flex min-w-0 flex-col items-center gap-2 text-center ${onClick ? "cursor-pointer rounded-lg transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1976D2] disabled:cursor-wait" : ""}`}
    >
      <span className="text-[13px] font-medium leading-5 text-[#52759F]">
        {label}
      </span>
      <span className="relative inline-flex">
        {badgeCount !== undefined && badgeCount > 0 && (
          <Badge
            count={badgeCount}
            color="gold"
            title={numberFormat.format(badgeCount) + " رزرو"}
            className="!absolute -right-1 -top-1 z-10"
          />
        )}
        {isLoading ? (
          <span role="status" className="motion-safe:animate-pulse">
            <span className="sr-only">در حال دریافت {label}</span>
            <span
              className="block rounded-full bg-[#E4ECF7]"
              style={{ width: circleGagetSize, height: circleGagetSize }}
            />
          </span>
        ) : (
          <Progress
            type="circle"
            status="normal"
            percent={progress}
            size={circleGagetSize}
            strokeColor={strokeColor}
            railColor={trailColor}
            strokeWidth={active ? activeStrokeWidth : strokeWidth}
            steps={
              segmented
                ? { count: stepsCount, gap: active ? activeGap : gap }
                : undefined
            }
            format={() =>
              format ?? (
                <span
                  className={`text-sm leading-5 ${active ? "font-bold text-[#1565C0]" : "font-medium text-[#52759F]"}`}
                >
                  <bdi>{value}</bdi>
                  {unit && (
                    <small
                      className={`${unitBelow ? "mt-1 block" : "ms-1"} text-[10px] font-normal`}
                    >
                      {unit}
                    </small>
                  )}
                </span>
              )
            }
          />
        )}
        <Icon
          size={iconSize}
          strokeWidth={0.75}
          aria-hidden="true"
          className="absolute -bottom-1 -left-1 z-10 rounded-full bg-white text-[#1976D2]"
        />
      </span>
      {detail && (
        <span className="max-w-full break-words text-[11px] leading-5 text-[#52759F]">
          <bdi>{detail}</bdi>
        </span>
      )}

      <button
        disabled={disabled}
        type="button"
        onClick={onClick}
        className="cursor-pointer shrink-0 mt-4 rounded-lg px-3 py-2 text-white bg-[#0C6FFF] hover:bg-[#0C6FFF]/90 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:bg-gray-200 disabled:text-gray-400"
      >
        {buttonLabel}
      </button>
    </Container>
  );
}
