import type { GenerateConfig } from "@rc-component/picker/generate";
import momentGenerateConfig from "@rc-component/picker/generate/moment";
import gregorianMoment from "moment";
import moment from "moment-jalaali";
import { toEnglishDigits } from "@/lib/persian";

export type ReportRange = { from: string; to: string };

const months = [
  "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
];

function jalaliFormat(format: string) {
  return format.replace(
    /\[[^\]]*\]|j?YYYY|j?YY|j?MMMM|j?MMM|j?MM|j?M|j?DD|j?D/g,
    (token) => token.startsWith("[") || token.startsWith("j") ? token : `j${token}`,
  );
}

export const jalaliGenerateConfig: GenerateConfig<moment.Moment> = {
  ...momentGenerateConfig,
  getNow: () => moment().locale("en"),
  getFixedDate: (date) => moment(date, "YYYY-MM-DD").locale("en"),
  getEndDate: (date) => date.clone().endOf("jMonth"),
  getYear: (date) => date.jYear(),
  getMonth: (date) => date.jMonth(),
  getDate: (date) => date.jDate(),
  addYear: (date, amount) => date.clone().add(amount, "jYear"),
  addMonth: (date, amount) => date.clone().add(amount, "jMonth"),
  setYear: (date, year) => date.clone().jYear(year),
  setMonth: (date, month) => date.clone().jMonth(month),
  setDate: (date, day) => date.clone().jDate(day),
  locale: {
    ...momentGenerateConfig.locale,
    getWeekFirstDay: () => 6,
    getWeekFirstDate: (_, date) => date.clone().subtract((date.day() + 1) % 7, "days"),
    getShortWeekDays: () => ["ی", "د", "س", "چ", "پ", "ج", "ش"],
    getShortMonths: () => months,
    format: (_, date, format) => date.clone().locale("en").format(
      jalaliFormat(format).replace(/jMMMM|jMMM/g, `[${months[date.jMonth()]}]`),
    ),
    parse: (_, text, formats) => {
      for (const format of formats) {
        const date = moment(toEnglishDigits(text), jalaliFormat(format), "en", true);
        if (date.isValid()) return date;
      }
      return null;
    },
  },
};

export function dailyUsageRange(serverDate: string): ReportRange | null {
  const current = gregorianMoment(
    serverDate.trim().replace(/\//g, "-"),
    [
      "YYYY-MM-DD HH:mm:ss", "YYYY-M-D HH:mm:ss",
      "YYYY-MM-DD HH:mm", "YYYY-M-D HH:mm",
      "YYYY-MM-DD", "YYYY-M-D",
      "YYYY-MM-DD[T]HH:mm:ssZ", "YYYY-MM-DD[T]HH:mm:ss.SSSZ",
    ],
    "en",
    true,
  );
  if (!current.isValid()) return null;

  return {
    from: current.clone().subtract(29, "days").locale("en").format("YYYY-MM-DD 00:00"),
    to: current.clone().locale("en").format("YYYY-MM-DD 23:59"),
  };
}

export function reportRange(from: moment.Moment, to: moment.Moment): ReportRange {
  return {
    from: from.clone().locale("en").format("jYYYY/jMM/jDD 00:00"),
    to: to.clone().locale("en").format("jYYYY/jMM/jDD 23:59"),
  };
}
