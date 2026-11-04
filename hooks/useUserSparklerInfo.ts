"use client";
import { useQuery } from "@tanstack/react-query";
import { getUserSparklerInfo } from "@/actions/sparklerInfo";
export function useUserSparklerInfo(
  username: string,
  serviceType: string,
  intUserID: string,
) {
  return useQuery({
    queryKey: ["userSparklerInfo", username, serviceType, intUserID],
    queryFn: () => getUserSparklerInfo(username, serviceType, intUserID),
    enabled: !!username,
  });
}
