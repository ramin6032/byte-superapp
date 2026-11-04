"use client";
import { useQuery } from "@tanstack/react-query";
import { getActiveStaticIpPackages } from "@/actions/staticIpPackages";
export function useActiveStaticIpPackages() {
  return useQuery({ queryKey: ["activeStaticIpPackages"], queryFn: () => getActiveStaticIpPackages() });
}