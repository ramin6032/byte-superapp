"use client";

import type { LucideIcon } from "lucide-react";

export function ModalDecoration({
  icon: Icon,
  active = true,
  raised = false,
}: {
  icon: LucideIcon;
  active?: boolean;
  raised?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-0 -top-10 z-0 mx-auto size-[100px] rounded-full bg-white p-1"
    >
      <Icon
        size={100}
        strokeWidth={0.4}
        className={`absolute z-10 fill-white ${active ? "text-[#1565C0]" : "text-[#999]"} ${raised ? "-top-[25px] left-2.5" : "left-0 top-0"}`}
      />
    </div>
  );
}

export function QueryFeedback({
  isLoading,
  error,
  onRetry,
}: {
  isLoading: boolean;
  error?: string;
  onRetry: () => void;
}) {
  if (isLoading) {
    return (
      <p role="status" className="mt-3 text-xs leading-6 text-[#52759F]">
        در حال دریافت اطلاعات…
      </p>
    );
  }
  if (!error) return null;
  return (
    <div
      role="alert"
      dir="rtl"
      className="mt-3 flex items-center justify-between gap-2 text-xs leading-6 text-amber-700"
    >
      <span>{error}</span>
      <button
        type="button"
        onClick={onRetry}
        className="shrink-0 rounded-lg px-3 py-2 text-[#0C6FFF] hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        تلاش دوباره
      </button>
    </div>
  );
}
