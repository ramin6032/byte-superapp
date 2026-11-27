"use client";

import { useState } from "react";
import { Alert, Button, Checkbox, Select } from "antd";
import { Info, TriangleAlert } from "lucide-react";
import type { UserInfoResponse } from "@/actions/userInfoAction";
import { lang } from "@/lib/constants";
import {
  numericValue,
  recordValue,
  reserveItems,
  textValue,
} from "../../serviceInfo/gagets/Gaget";
import { useOperationUser } from "../useOperationUser";
import { useActivateReserveService } from "@/hooks/useActivateReserveService";

export type ServiceReserveProps = {
  user?: UserInfoResponse | null;
};

export default function ServiceReserve({
  user: providedUser,
}: ServiceReserveProps = {}) {
  const [selected, setSelected] = useState<string>();
  const [checked, setChecked] = useState(false);
  const { user, username, isLoading, error } = useOperationUser(providedUser);
  const mutation = useActivateReserveService(username);
  const intUserID = numericValue(user?.intUserID);
  const oldServiceTypeID = numericValue(user?.serviceTypeID);
  const newServiceTypeID = numericValue(selected);
  const options = (reserveItems(user?.reserveServices) ?? []).flatMap(
    (item) => {
      const service = recordValue(item);
      const id = service?.reserveServiceID;
      return typeof id === "string" || typeof id === "number"
        ? [
            {
              label: textValue(service?.reserveServiceName, "سرویس رزرو"),
              value: String(id),
            },
          ]
        : [];
    },
  );
  const needsConfirmation = Boolean(
    selected && user?.remainedDays && !user.isExpired,
  );
  const canActivate = Boolean(
    user &&
    username &&
    user.serviceType &&
    selected &&
    intUserID !== null &&
    intUserID > 0 &&
    Number.isSafeInteger(intUserID) &&
    oldServiceTypeID !== null &&
    Number.isSafeInteger(oldServiceTypeID) &&
    newServiceTypeID !== null &&
    Number.isSafeInteger(newServiceTypeID) &&
    options.some((option) => option.value === selected) &&
    (!needsConfirmation || checked) &&
    !user.activationReserveServiceInProgress &&
    !mutation.isPending &&
    !mutation.isSuccess,
  );

  if (!user && isLoading) {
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
  if (mutation.isSuccess || user.activationReserveServiceInProgress) {
    return (
      <Alert
        description={lang.serviceReserve.successAlert}
        type="info"
        showIcon
        icon={<Info size={18} />}
        banner
      />
    );
  }

  return (
    <div dir="rtl" className="space-y-4 px-2">
      <p className="text-xs leading-6 text-[#52759F]">
        {lang.serviceReserve.selectBoxSubtitle}
      </p>
      <Select<string>
        aria-label="انتخاب سرویس رزرو"
        className="w-full"
        size="large"
        value={selected}
        onChange={(value) => {
          setSelected(value);
          setChecked(false);
          mutation.reset();
        }}
        placeholder={
          user.reserveServiceStatus
            ? lang.serviceReserve.selectBoxPlaceholder
            : lang.serviceReserve.selectBoxPlaceholderForNoneService
        }
        disabled={!user.reserveServiceStatus || mutation.isPending}
        options={options}
      />
      {needsConfirmation && (
        <Alert
          type="warning"
          showIcon
          icon={<TriangleAlert size={18} />}
          description={
            <div className="text-justify text-xs leading-6">
              <p>{lang.serviceReserve.remainedServiceAlert}</p>
              <div className="mt-3 text-center">
                <Checkbox
                  checked={checked}
                  disabled={mutation.isPending}
                  onChange={(event) => setChecked(event.target.checked)}
                >
                  {lang.serviceReserve.checkboxLabel}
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
            if (
              canActivate &&
              intUserID !== null &&
              oldServiceTypeID !== null &&
              newServiceTypeID !== null
            ) {
              mutation.mutate({
                intUserID,
                serviceType: user.serviceType,
                oldServiceTypeID,
                newServiceTypeID,
              });
            }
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
