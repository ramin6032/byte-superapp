"use client";
import { useQuery } from "@tanstack/react-query";
import { getUserSparklerDetailsReport } from "@/actions/sparklerDetailsReport";
export function useUserSparklerDetailsReport(
  username: string,
  serviceType: string,
) {
  return useQuery({
    queryKey: ["userSparklerDetailsReport", username, serviceType],
    queryFn: () => getUserSparklerDetailsReport(username, serviceType),
    enabled: !!username,
  });
}
