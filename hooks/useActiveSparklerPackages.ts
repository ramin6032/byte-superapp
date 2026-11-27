"use client";

import { useQuery } from "@tanstack/react-query";
import { getActiveSparklerPackages } from "@/actions/sparklerPackages";

export function useActiveSparklerPackages(
  serviceType: string,
  providerID: string,
) {
  return useQuery({
    queryKey: ["activeSparklerPackages", serviceType, providerID],
    queryFn: () => getActiveSparklerPackages(serviceType, providerID),
    enabled: Boolean(providerID && serviceType),
  });
}
