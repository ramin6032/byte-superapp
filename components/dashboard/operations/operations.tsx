"use client";

import { Suspense, useState } from "react";
import { Segmented } from "antd";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import Request from "./request/request";
import ReserveServices from "./reserveServices/reserveServices";
import IpInformation from "./info/information";
import DiscountCodes from "./discountCodes/discountCodes";
import { OperationError, OperationLoading } from "./OperationFeedback";
import { useOperationUser } from "./useOperationUser";

type OperationItem = "reserve" | "request" | "discountCode" | "ip";
const items: { label: string; value: OperationItem }[] = [
  { label: "فعالسازی", value: "reserve" },
  { label: "درخواست‌ها", value: "request" },
  { label: "کدهای تخفیف", value: "discountCode" },
  { label: "IP / فشفشه", value: "ip" },
];

export default function Operations({ user: providedUser }: { user?: UserInfoResponse | null } = {}) {
  const { user, username, isLoading, error } = useOperationUser(providedUser);
  if (!user && isLoading) return <OperationLoading />;
  if (!user) return <OperationError message={error || "اطلاعات اشتراک در دسترس نیست."} />;
  return <OperationPanels key={username} user={user} />;
}

function OperationPanels({ user }: { user: UserInfoResponse }) {
  const [activeItem, setActiveItem] = useState<OperationItem>("reserve");
  return (
    <section className="flex h-full min-w-0 flex-col gap-3" dir="rtl" aria-label="عملیات اشتراک">
      <Segmented<OperationItem>
        options={items}
        block
        size="large"
        value={activeItem}
        onChange={setActiveItem}
      />
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto pt-1">
        <Suspense fallback={<OperationLoading />}>
          {activeItem === "request" && <Request user={user} />}
          {activeItem === "reserve" && <ReserveServices user={user} />}
          {activeItem === "ip" && <IpInformation user={user} />}
          {activeItem === "discountCode" && <DiscountCodes user={user} />}
        </Suspense>
      </div>
    </section>
  );
}
