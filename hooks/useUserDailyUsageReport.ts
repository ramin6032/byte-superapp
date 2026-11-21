"use client";
import { useQuery } from "@tanstack/react-query";
import { getUserDailyUsageReport } from "@/actions/dailyUsageReport";
export function useUserDailyUsageReport(
  username: string,
  from: string,
  to: string,
) {
  const query = useQuery({
    queryKey: ["userDailyUsageReport", username, from, to],
    queryFn: () => getUserDailyUsageReport(username, from, to),
    enabled: !!username && !!from && !!to,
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
