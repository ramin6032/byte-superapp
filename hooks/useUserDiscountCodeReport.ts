"use client";
import { useQuery } from "@tanstack/react-query";
import { getUserDiscountCodeReport } from "@/actions/discountCodeReport";
export function useUserDiscountCodeReport(username: string) {
  const query = useQuery({
    queryKey: ["userDiscountCodeReport", username],
    queryFn: () => getUserDiscountCodeReport(username),
    enabled: !!username,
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
