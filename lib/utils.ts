/**
 * ابزارهای عمومی مورد استفاده در کامپوننت‌ها.
 */

import moment from "moment-jalaali";

/**
 * ادغام نام‌های کلاسی CSS با حذف مقادیر تکراری و پشتیبانی از کلاس‌های شرطی.
 *
 * @param inputs - آرایه‌ای از نام‌های کلاس، رشته‌های شرطی یا توابع برگردانندهٔ مقدار شرطی
 * @returns رشتهٔ نهایی نام‌های کلاس
 */
export { cn } from "cn";

//تبدیل مقدار به درصد
export function convertToPercent({
  total,
  value,
}: {
  total: number;
  value: number;
}) {
  if (total && value) {
    if (value > 0) return (value * 100) / total;
    return 0;
  }
  return false;
}

//مشخص کننده شارز ماهیانه سرویس
export function serviceHasPerMonthCharge(userData: {
  serviceGroup: string | undefined;
}) {
  if (userData?.serviceGroup)
    return userData?.serviceGroup?.search("PM") === -1 ? false : true;
  return false;
}

/**
 * Calculate the difference between two Jalali dates in days
 * @param {string} date1 - First Jalali date in format 'YYYY/MM/DD'
 * @param {string} date2 - Second Jalali date in format 'YYYY/MM/DD'
 * @returns {number} - Number of days between the dates (positive if date2 is later, negative if date1 is later)
 */
export function dateDiffDays(date1: string, date2: string): number {
  if (!date1 || !date2) return 0;

  const moment1 = moment(date1, "YYYY/MM/DD");
  const moment2 = moment(date2, "YYYY/MM/DD");

  if (!moment1.isValid() || !moment2.isValid()) return 0;

  return moment2.diff(moment1, "days");
}

const normalizeDate = (dateInput: Date | string): number => {
  if (!dateInput) return NaN;
  if (dateInput instanceof Date) return dateInput.getTime();

  let dateString = dateInput.toString().trim();

  // حذف slash و تبدیل به dash
  dateString = dateString.replace(/\//g, "-");

  const dateMatch =
    /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2})(?::(\d{1,2})(?::(\d{1,2}))?)?)?$/.exec(
      dateString,
    );

  if (dateMatch) {
    const [, y, m = "1", d = "1", hh = "0", mm = "0", ss = "0"] = dateMatch;

    const padded = [y, m.padStart(2, "0"), d.padStart(2, "0")].join("-");
    const time = [hh, mm, ss].map((v) => v.padStart(2, "0")).join(":");

    dateString = `${padded}T${time}`;
  } else {
    if (dateString.includes(" ") && !dateString.includes("T")) {
      dateString = dateString.replace(" ", "T");
    }

    if (!dateString.includes("T")) {
      dateString = `${dateString}T00:00:00`;
    }
  }
  return new Date(dateString).getTime();
};

//روز باقی مانده تا شارژ مجدد
export function dateDiffToCharge({
  currentDate,
  nextChargeDate,
}: {
  currentDate: Date | string;
  nextChargeDate: Date | string;
}) {
  if (nextChargeDate) {
    const current = normalizeDate(currentDate);
    const nextCharge = normalizeDate(nextChargeDate);

    const rechargeDays = dateDifferenceInDays(current, nextCharge);
    const rechargeHours = dateDifferenceInHours(current, nextCharge);
    const rechargeMinuts = dateDifferenceInMinutes(current, nextCharge);

    if (rechargeDays > 0) return { value: rechargeDays, label: "روز دیگر" };
    if (rechargeHours > 0) return { value: rechargeHours, label: "ساعت دیگر" };
    if (rechargeMinuts > 0)
      return { value: rechargeMinuts, label: "دقیقه دیگر" };

    return { value: 0, label: "-" };
  } else {
    return { value: 0, label: "ندارد" };
  }
}

function dateDifferenceInMinutes(
  dateInitial: number,
  dateFinal: number,
): number {
  return (dateFinal - dateInitial) / 60_000;
}

function dateDifferenceInHours(dateInitial: number, dateFinal: number): number {
  return (dateFinal - dateInitial) / 3600_000;
}

function dateDifferenceInDays(dateInitial: number, dateFinal: number): number {
  return (dateFinal - dateInitial) / (3600_000 * 24);
}

export function discountPercentPrice(
  price: string,
  discountPercent: number,
): string {
  return Math.round(
    (parseInt(price) * (100 - discountPercent)) / 100,
  ).toString();
}

export function dateDiff({
  currentDate,
  nextChargeDate,
}: {
  currentDate: Date | string;
  nextChargeDate: Date | string;
}) {
  if (nextChargeDate) {
    const current = normalizeDate(currentDate);
    const nextCharge = normalizeDate(nextChargeDate);

    const rechargeDays = dateDifferenceInDays(current, nextCharge);
    const rechargeHours = dateDifferenceInHours(current, nextCharge);
    const rechargeMinuts = dateDifferenceInMinutes(current, nextCharge);

    if (rechargeDays) return { value: rechargeDays, label: "روز دیگر" };
    if (rechargeHours) return { value: rechargeHours, label: "ساعت دیگر" };
    if (rechargeMinuts) return { value: rechargeMinuts, label: "دقیقه دیگر" };
    return { value: 0, label: "-" };
  } else {
    return { value: "", label: "ندارد" };
  }
}
