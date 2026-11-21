"use client";

import { useQuery } from "@tanstack/react-query";
import { getActiveServicePackages } from "@/actions/servicePackages";

export function useActiveServicePackages(typeOfSale: string, serviceType: string, providerID: string) {
  return useQuery({
    queryKey: ["activeServicePackages", typeOfSale, serviceType, providerID],
    queryFn: () => getActiveServicePackages(typeOfSale, serviceType, providerID),
    enabled: Boolean(typeOfSale && serviceType && providerID),
  });
}
