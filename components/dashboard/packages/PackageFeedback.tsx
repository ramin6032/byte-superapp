"use client";

import { Alert, Button, Empty } from "antd";
import { RefreshCw } from "lucide-react";

export function PackageError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <Alert
      type="error"
      showIcon
      title="دریافت اطلاعات ناموفق بود"
      description={message}
      action={
        <Button size="small" icon={<RefreshCw size={14} />} onClick={onRetry}>
          تلاش مجدد
        </Button>
      }
    />
  );
}

export function PackageEmpty({
  description = "بسته‌ای برای این اشتراک موجود نیست.",
}: {
  description?: string;
}) {
  return (
    <div className="flex min-h-52 items-center justify-center rounded-2xl   p-4">
      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={description} />
    </div>
  );
}
