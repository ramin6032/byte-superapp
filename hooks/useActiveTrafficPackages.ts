"use client";
import { useQuery } from "@tanstack/react-query";
import { getActiveTrafficPackages } from "@/actions/trafficPackages";
export function useActiveTrafficPackages(serviceType: string, intUserID: string, providerID: string) {
  return useQuery({ queryKey: ["activeTrafficPackages", serviceType, intUserID, providerID], queryFn: () => getActiveTrafficPackages({ serviceType, intUserID, providerID }), enabled: Boolean(serviceType && intUserID && providerID) });
}
