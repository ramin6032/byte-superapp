"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getUserLoyalityDiscountInfo,
  type LoyaltyDiscountInfoParams,
} from "@/actions/loyaltyDiscountAction";

export function useUserLoyalityDiscountInfo(params: LoyaltyDiscountInfoParams) {
  const { nationalCode, netAccUsername, serviceType, intUserID } = params;

  const query = useQuery({
    queryKey: [
      "userLoyalityDiscountInfo",
      nationalCode,
      netAccUsername,
      serviceType,
      intUserID,
    ],
    queryFn: () => getUserLoyalityDiscountInfo(params),
    enabled: Boolean(nationalCode),
    staleTime: Infinity,
  });

  return {
    ...query,
    error: query.isError
      ? "خطا در انجام عملیات "
      : !query.data?.ok && query.data?.message
        ? query.data.message
        : "",
  };
}