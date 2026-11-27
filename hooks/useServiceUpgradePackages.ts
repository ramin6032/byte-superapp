"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getBandwidthUpgradePackages,
  getFreeNightInfo,
} from "@/actions/serviceUpgradePackages";

export function useFreeNightInfo(intUserID: string, serviceType: string) {
  return useQuery({
    queryKey: ["freeNight", intUserID, serviceType],
    queryFn: () => getFreeNightInfo(parseInt(intUserID), serviceType),
    enabled: Boolean(intUserID && serviceType),
  });
}

export function useBandwidthUpgradePackages(
  intUserID: string,
  serviceType: string,
) {
  return useQuery({
    queryKey: ["bandwidthUpgrade", intUserID, serviceType],
    queryFn: () =>
      getBandwidthUpgradePackages(parseInt(intUserID), serviceType),
    enabled: Boolean(intUserID && serviceType),
  });
}
