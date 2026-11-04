"use client";
import { useQuery } from "@tanstack/react-query";
import { getUserCreditInfo } from "@/actions/creditInfoAction";
export function useUserCreditInfo(username: string) {
  const query = useQuery({
    queryKey: ["userCreditInfo", username],
    queryFn: () => getUserCreditInfo(username),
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
