"use client";

import { useQuery } from "@tanstack/react-query";
import { getActiveServicePackagesForExpireUsers } from "@/actions/servicePackages";

export function useExpireUserServicePackages(
  intUserId: string,
  serviceType: string,
  providerID: string,
) {
  return useQuery({
    queryKey: ["ExpireUserServicePackages", intUserId, serviceType, providerID],
    queryFn: () =>
      getActiveServicePackagesForExpireUsers(
        parseInt(intUserId),
        serviceType,
        providerID,
      ),
    enabled: Boolean(intUserId && serviceType && providerID),
  });
}
