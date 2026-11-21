"use client";

import { useState } from "react";
import { Alert, Button, Checkbox, Select } from "antd";
import { Info, TriangleAlert } from "lucide-react";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import type { UserSparklerInfoResponse } from "@/actions/sparklerInfo";
import { useUserSparklerInfo } from "@/hooks/useUserSparklerInfo";
import { lang } from "@/lib/constants";
import {
  numericValue,
  recordValue,
  textValue,
} from "../../serviceInfo/gagets/Gaget";
import { useOperationUser } from "../useOperationUser";
import { useActivateReserveSparkler } from "@/hooks/useActivateReserveSparkler";

export type SparklerReserveProps = {
  user?: UserInfoResponse | null;
  sparkler?: UserSparklerInfoResponse | null;
};

export default function SparklerReserve({
  user: providedUser,
  sparkler: providedSparkler,
}: SparklerReserveProps = {}) {
  const [selected, setSelected] = useState<string>();
  const [checked, setChecked] = useState(false);
  const {
    user,
    username,
    isLoading: isUserLoading,
    error: userError,
  } = useOperationUser(providedUser);
  const query = useUserSparklerInfo(
    user ? username : "",
    user?.serviceType || "",
    user?.intUserID || "",
  );
  const sparkler =
    (query.data?.ok ? query.data.data : undefined) ?? providedSparkler;
  const mutation = useActivateReserveSparkler(username);
  const memberSparklerID = numericValue(selected);
  const reserves = sparkler?.reserveSparkler ?? user?.reserveSparkler ?? [];
  const options = reserves.flatMap((item) => {
    const reserve = recordValue(item);
    const id = reserve?.memberSparklerID ?? reserve?.memberSparklersID;
    return typeof id === "string" || typeof id === "number"
      ? [
          {
            label: textValue(reserve?.sparklerName, "فشفشه رزرو"),
            value: String(id),
          },
        ]
      : [];
  });
  const hasReserve =
    sparkler?.reserveSparklerStatus ?? user?.reserveSparklerStatus;
  const hasActive = sparkler?.activeSparklerStatus ?? user?.sparklerStatus;
  const needsConfirmation = Boolean(selected && hasActive);
  const canActivate = Boolean(
    user &&
    username &&
    selected &&
    !user.isExpired &&
    memberSparklerID !== null &&
    memberSparklerID > 0 &&
    Number.isSafeInteger(memberSparklerID) &&
    options.some((option) => option.value === selected) &&
    (!needsConfirmation || checked) &&
    !mutation.isPending &&
    !mutation.isSuccess,
  );
  const error = query.isError
    ? query.error.message
    : query.data && !query.data.ok
      ? query.data.message
      : userError;

  if ((!user && isUserLoading) || (!sparkler && query.isLoading)) {
    return (
      <p role="status" className="p-3 text-center text-xs text-[#52759F]">
        دریافت اطلاعات...
      </p>
    );
  }
  if (!user) {
    return (
      <Alert
        type="error"
        description={error || "اطلاعات سرویس در دسترس نیست."}
        showIcon
        icon={<Info size={18} />}
      />
    );
  }
  if (mutation.isSuccess) {
    return (
      <Alert
        description={lang.sparklerReserve.successAlert}
        type="info"
        showIcon
        icon={<Info size={18} />}
        banner
      />
    );
  }
  if (user.isExpired) {
    return (
      <Alert
        type="error"
        description={lang.sparklerReserve.serviceExpiredAlert}
        showIcon
        icon={<Info size={18} />}
        banner
      />
    );
  }

  return (
    <div dir="rtl" className="flex flex-col gap-4 px-2">
      <p className="text-xs leading-6 text-[#52759F]">
        {lang.sparklerReserve.selectBoxSubtitle}
      </p>
      {error && (
        <Alert
          type="error"
          description={error}
          showIcon
          icon={<Info size={18} />}
        />
      )}
      <Select<string>
        aria-label="انتخاب فشفشه رزرو"
        className="w-full"
        size="large"
        value={selected}
        onChange={(value) => {
          setSelected(value);
          setChecked(false);
          mutation.reset();
        }}
        placeholder={
          hasReserve
            ? lang.sparklerReserve.selectBoxPlaceholder
            : lang.sparklerReserve.selectBoxPlaceholderForNoneSparkler
        }
        disabled={!hasReserve || mutation.isPending}
        options={options}
      />
      {needsConfirmation && (
        <Alert
          type="warning"
          showIcon
          icon={<TriangleAlert size={18} />}
          description={
            <div className="text-justify text-xs leading-6">
              <p>{lang.sparklerReserve.remainedSparklerAlert}</p>
              <div className="mt-3 text-center">
                <Checkbox
                  checked={checked}
                  disabled={mutation.isPending}
                  onChange={(event) => setChecked(event.target.checked)}
                >
                  {lang.sparklerReserve.checkboxLabel}
                </Checkbox>
              </div>
            </div>
          }
        />
      )}
      {mutation.isError && (
        <Alert
          type="error"
          description={mutation.error.message}
          showIcon
          icon={<Info size={18} />}
        />
      )}
      <div className="flex justify-center">
        <Button
          onClick={() => {
            if (canActivate && memberSparklerID !== null)
              mutation.mutate({ memberSparklerID });
          }}
          type="primary"
          size="large"
          className="my-3 !w-full sm:!w-auto sm:!min-w-[250px]"
          disabled={!canActivate}
          loading={mutation.isPending}
        >
          فعالسازی
        </Button>
      </div>
    </div>
  );
}
