"use client";

import { useId, useState, type FormEvent } from "react";
import { Button, DatePicker } from "antd";
import faIR from "antd/locale/fa_IR";
import moment from "moment-jalaali";
import {
  jalaliGenerateConfig,
  reportRange,
  type ReportRange,
} from "./reportDates";

const PersianDatePicker =
  DatePicker.generatePicker<moment.Moment>(jalaliGenerateConfig);

type Props = {
  onSubmit: (range: ReportRange) => void;
  isLoading?: boolean;
  disabled?: boolean;
};

export default function ReportDateRange({
  onSubmit,
  isLoading = false,
  disabled = false,
}: Props) {
  const id = useId();
  const [from, setFrom] = useState<moment.Moment | null>(null);
  const [to, setTo] = useState<moment.Moment | null>(null);
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled || isLoading) return;
    if (!from || !to) {
      setError("بازه زمانی انتخاب نشده است");
      return;
    }
    if (to.isBefore(from, "day")) {
      setError("تاریخ پایان باید پس از تاریخ شروع باشد");
      return;
    }
    if (to.isAfter(from.clone().add(3, "jMonth"), "day")) {
      setError("حد مجاز بازه زمانی ۳ ماه می‌باشد");
      return;
    }
    setError("");
    onSubmit(reportRange(from, to));
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      <div className="flex flex-wrap items-end gap-2">
        <div className="flex min-w-40 flex-1 flex-col gap-1">
          <label htmlFor={`${id}-from`} className="text-xs">
            تاریخ شروع
          </label>
          <PersianDatePicker
            id={`${id}-from`}
            locale={faIR.DatePicker}
            value={from}
            format="jYYYY/jMM/jDD"
            placeholder="تاریخ شروع"
            onChange={(date) => {
              setFrom(date);
              setError("");
            }}
            disabled={disabled}
            className="w-full"
          />
        </div>
        <div className="flex min-w-40 flex-1 flex-col gap-1">
          <label htmlFor={`${id}-to`} className="text-xs">
            تاریخ پایان
          </label>
          <PersianDatePicker
            id={`${id}-to`}
            locale={faIR.DatePicker}
            value={to}
            format="jYYYY/jMM/jDD"
            placeholder="تاریخ پایان"
            onChange={(date) => {
              setTo(date);
              setError("");
            }}
            disabledDate={(date) => Boolean(from && date.isBefore(from, "day"))}
            disabled={disabled}
            className="w-full"
          />
        </div>
        <Button
          type="primary"
          htmlType="submit"
          loading={isLoading}
          disabled={disabled}
          className="block w-full md:w-auto"
        >
          نمایش گزارش
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </form>
  );
}
