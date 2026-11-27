import { toEnglishDigits } from "@/lib/persian";

export function reportNumber(value: string | number | null | undefined) {
  const number = Number(toEnglishDigits(value ?? "").replace(/[,٬]/g, ""));
  return Number.isFinite(number) ? number : 0;
}

export function formatReportNumber(value: string | number, maximumFractionDigits = 1) {
  return reportNumber(value).toLocaleString("fa-IR", { maximumFractionDigits });
}

export function reportDateTime(value: string | null | undefined) {
  return value?.trim().replace(/(\d{2}:\d{2}):\d{2}$/, "$1") || "—";
}

export function reportDate(value: string | null | undefined) {
  return value?.split(/[ T]/)[0] || "—";
}
