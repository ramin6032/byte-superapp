"use client";

import { useState, type ReactNode } from "react";
import { Badge, Button } from "antd";
import type { ServerActionResponse } from "@/actions/callApi";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import PaymentModal from "./paymentModal/paymentModal";
import Loading from "./loading";
import { PackageEmpty, PackageError } from "./PackageFeedback";
import { packagePrice, type PackageView } from "./packageUtils";

type PackageQuery = {
  data?: ServerActionResponse<unknown>;
  error: unknown;
  isPending: boolean;
  isError: boolean;
  refetch: () => unknown;
};

export default function PackageCatalog({
  query,
  packages,
  children,
  emptyDescription,
  username,
  user,
}: {
  query: PackageQuery;
  packages: PackageView[];
  children?: ReactNode;
  emptyDescription?: string;
  username: string;
  user: UserInfoResponse;
}) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const selected = packages.find(
    (item, index) => `${item.id}:${index}` === selectedKey,
  );
  if (query.isPending) return <Loading />;
  if (
    query.isError ||
    (query.data && !query.data.ok && query.data.message !== "موردی یافت نشد.")
  ) {
    return (
      <PackageError
        message={
          query.data && !query.data.ok
            ? query.data.message
            : query.error instanceof Error
              ? query.error.message
              : "در دریافت بسته‌ها مشکلی پیش آمده است."
        }
        onRetry={() => {
          void query.refetch();
        }}
      />
    );
  }

  return (
    <div className="space-y-3">
      {children}
      {!packages.length ? (
        <PackageEmpty description={emptyDescription} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {packages.map((item, index) => (
            <article
              key={`${item.id}:${index}`}
              className="flex min-w-0 flex-col gap-3 rounded-2xl border border-[#E4ECF7] bg-white p-4 text-[#0A2540] shadow-sm"
            >
              <h2 className="break-words text-sm font-semibold leading-6 text-[#0C6FFF]">
                {item.title}
              </h2>
              {item.badges?.map((badge, index) => (
                <span key={index} className="bg-blue-50">
                  {badge}
                </span>
              ))}
              <dl className="space-y-2 text-xs">
                {item.details.map((detail) => (
                  <div
                    key={detail.label}
                    className="flex flex-wrap items-start justify-between gap-2"
                  >
                    <dt className="text-[#52759F]">{detail.label}</dt>
                    <dd className="font-medium">
                      <bdi>{detail.value}</bdi>
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-[#E4ECF7] pt-3">
                <p className="text-base font-semibold">
                  <bdi>{packagePrice(item.price)}</bdi>
                </p>
                {item.price !== null &&
                  item.originalPrice != null &&
                  item.originalPrice > item.price && (
                    <span className="text-xs text-slate-400 line-through">
                      <span className="sr-only">قیمت قبلی: </span>
                      <bdi>{packagePrice(item.originalPrice)}</bdi>
                    </span>
                  )}
              </div>
              <Button
                block
                type="primary"
                aria-haspopup="dialog"
                disabled={
                  item.price === null || !item.payment || item.payment.disabled
                }
                onClick={() => setSelectedKey(`${item.id}:${index}`)}
              >
                انتخاب و پرداخت
              </Button>
            </article>
          ))}
        </div>
      )}
      {selected && selected.price !== null && selected.payment && (
        <PaymentModal
          key={`${username}:${selectedKey}:${selected.price}`}
          username={username}
          user={user}
          item={selected}
          payment={selected.payment}
          onClose={() => setSelectedKey(null)}
        />
      )}
    </div>
  );
}
