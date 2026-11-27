import { PackageRecord } from "@/actions/servicePackages";
import type { PackagePayment } from "./paymentModal/paymentTypes";

export type PackageView = {
  id: string;
  title: string;
  price: number | null;
  originalPrice?: number | null;
  details: { label: string; value: string }[];
  badges?: string[];
  payment?: PackagePayment;
};

export const packageNumberFormat = new Intl.NumberFormat("fa-IR", {
  maximumFractionDigits: 2,
});

export function packageNumber(value: unknown): number | null {
  if (typeof value !== "number" && typeof value !== "string") return null;
  if (String(value).trim() === "") return null;
  const number = Number(String(value).replaceAll(",", ""));
  return Number.isFinite(number) && number >= 0 ? number : null;
}

export function packageText(value: unknown, fallback = "نامشخص") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

export function packageRecords(value: unknown): PackageRecord[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is PackageRecord =>
      item !== null && typeof item === "object" && !Array.isArray(item),
  );
}

export function saleRecords(value: unknown): PackageRecord[] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return [];
  const saleInfo = (value as PackageRecord).saleInfo;
  return packageRecords(Array.isArray(saleInfo) ? saleInfo : [saleInfo]);
}

export function packageMeasure(value: unknown, unit: string, divisor = 1) {
  const number = packageNumber(value);
  return number === null
    ? "نامشخص"
    : `${packageNumberFormat.format(number / divisor)} ${unit}`;
}

export function packagePrice(value: unknown) {
  const number = packageNumber(value);
  return number === null
    ? "قیمت نامشخص"
    : `${packageNumberFormat.format(number / 10)} تومان`;
}

export function packageFlag(value: unknown) {
  return value === true || value === 1 || value === "1" || value === "on";
}
