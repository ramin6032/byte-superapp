"use client";

import { Alert, Button, Spin } from "antd";

export function OperationLoading() {
  return (
    <div className="flex min-h-48 items-center justify-center" role="status" aria-label="دریافت اطلاعات">
      <Spin />
    </div>
  );
}

export function OperationError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Alert
      type="error"
      showIcon
      title="در دریافت اطلاعات مشکلی پیش آمد"
      description={message}
      action={onRetry ? <Button size="small" onClick={onRetry}>تلاش مجدد</Button> : undefined}
    />
  );
}
