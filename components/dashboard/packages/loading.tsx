"use client";

import { Skeleton } from "antd";

export default function Loading() {
  return (
    <div role="status" aria-label="در حال دریافت بسته‌ها">
      <span className="sr-only">در حال دریافت بسته‌ها</span>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="rounded-2xl border border-[#E4ECF7] bg-white p-4">
            <Skeleton active paragraph={{ rows: 3 }} />
          </div>
        ))}
      </div>
    </div>
  );
}
