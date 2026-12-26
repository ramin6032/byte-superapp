"use client";

import { useMemo, useState } from "react";
import { Button, Modal } from "antd";
import type { ActiveDiscountCodeResponse } from "@/actions/discountCode";
import DiscountCodes from "@/components/dashboard/operations/discountCodes/discountCodes";
import { useActiveDiscountCode } from "@/hooks/useActiveDiscountCode";
import { useServerInfo } from "@/hooks/useServerInfo";
import { useUserInfo } from "@/hooks/useUserInfo";
import { dateDiffDays } from "@/lib/utils";

type ExpiredDiscountcodeProps = {
  username: string;
};

type ActiveDiscountCode = NonNullable<ActiveDiscountCodeResponse>;

type ExpiringDiscountCode = ActiveDiscountCode & {
  gregorianExpireDate?: string | null;
  expireDate?: string | null;
};

function getCookie(cname: string) {
  const name = `${cname}=`;
  const decodedCookie = decodeURIComponent(document.cookie);
  const ca = decodedCookie.split(";");

  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === " ") c = c.substring(1);
    if (c.indexOf(name) === 0) return c.substring(name.length, c.length);
  }

  return "";
}

export default function ExpiredDiscountcode({
  username,
}: ExpiredDiscountcodeProps) {
  const [dismissed, setDismissed] = useState(false);

  const userInfo = useUserInfo(username);
  const user = userInfo.data?.ok ? userInfo.data.data : undefined;

  const discountCodesQuery = useActiveDiscountCode(username);
  const serverInfoQuery = useServerInfo();

  const discountCodes = useMemo<ExpiringDiscountCode[]>(() => {
    if (!discountCodesQuery.data?.ok) return [];
    const data = discountCodesQuery.data.data;
    return Array.isArray(data) ? (data as ExpiringDiscountCode[]) : [];
  }, [discountCodesQuery.data]);

  const serverDate = serverInfoQuery.data?.ok
    ? serverInfoQuery.data.data?.georgianServerCurrentDate
    : undefined;

  const expireNearDiscountCodeList = useMemo(
    () =>
      discountCodes.filter((code) => {
        const expireDate = code.gregorianExpireDate ?? code.expireDate ?? "";
        const diff = dateDiffDays(serverDate ?? "", expireDate);
        return diff > 0 && diff < 8;
      }),
    [discountCodes, serverDate],
  );

  const hasSeenCookie =
    typeof document !== "undefined" &&
    getCookie("seenDiscountCodeAlertPopup") === "true";

  const show =
    Boolean(user) &&
    expireNearDiscountCodeList.length > 0 &&
    !hasSeenCookie &&
    !dismissed;

  const onClickOkAlert = () => {
    const d = new Date();
    d.setTime(d.getTime() + 86400);
    document.cookie = `seenDiscountCodeAlertPopup=true; expires=${d.toUTCString()}`;
    setDismissed(true);
  };

  if (!show) return null;

  return (
    <Modal open={show} onCancel={() => setDismissed(true)} footer={false}>
      <div className="flex flex-col gap-3 p-4">
        <p className="text-xl font-medium text-gray-900">
          {`${
            String(user?.personType) === "1"
              ? user?.userNameFamily
              : user?.companyName
          } عزیز`}
        </p>
        <p className="text-sm">
          کدهای تخفیف زیر برای شما فعال است و به زودی منقضی خواهد شد
        </p>
        <DiscountCodes user={user} discountCodes={expireNearDiscountCodeList} />
        <Button
          size="large"
          type="primary"
          onClick={onClickOkAlert}
          block
        >
          متوجه شدم
        </Button>
      </div>
    </Modal>
  );
}