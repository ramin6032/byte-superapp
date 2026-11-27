"use client";

import { useQuery } from "@tanstack/react-query";
import { getUserOpinionService } from "@/actions/servicePackages";

export function useOpinionServicePackages(
  intUserId: string,
  serviceType: string,
  providerID: string,
) {
  return useQuery({
    queryKey: ["opinionServicePackages", intUserId, serviceType, providerID],
    queryFn: () =>
      getUserOpinionService(parseInt(intUserId), serviceType, providerID),
    enabled: Boolean(intUserId && serviceType && providerID),
  });
}
