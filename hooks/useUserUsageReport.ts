"use client";
import { useQuery } from "@tanstack/react-query";
import { getUserUsageReport } from "@/actions/usageReport";
export function useUserUsageReport(username: string, from: string, to: string) {
  return useQuery({ queryKey: ["userUsageReport", username, from, to], queryFn: () => getUserUsageReport(username, from, to), enabled: !!username });
}