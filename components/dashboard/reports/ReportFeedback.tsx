"use client";

import { Alert, Button, Empty, Spin } from "antd";

export function ReportLoading() {
  return (
    <div className="flex min-h-52 items-center justify-center" role="status" aria-label="در حال دریافت گزارش">
      <Spin />
    </div>
  );
}

export function ReportError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Alert
      type="error"
      showIcon
      title="دریافت گزارش ناموفق بود"
      description={message}
      action={<Button size="small" onClick={onRetry}>تلاش مجدد</Button>}
    />
  );
}

export function ReportEmpty({ description = "اطلاعاتی جهت نمایش وجود ندارد" }: { description?: string }) {
  return (
    <div className="flex min-h-52 items-center justify-center">
      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={description} />
    </div>
  );
}
