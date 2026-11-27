"use client";

import { useQuery } from "@tanstack/react-query";
import { getActiveServicePackages } from "@/actions/servicePackages";

export function useActiveServicePackages(
  intUserId: string,
  typeOfSale: string,
  serviceType: string,
  providerID: string,
) {
  return useQuery({
    queryKey: [
      "activeServicePackages",
      intUserId,
      typeOfSale,
      serviceType,
      providerID,
    ],
    queryFn: () =>
      getActiveServicePackages(
        parseInt(intUserId),
        typeOfSale,
        serviceType,
        providerID,
      ),
    enabled: Boolean(intUserId && typeOfSale && serviceType && providerID),
  });
}
