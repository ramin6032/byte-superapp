"use client";
import { useQuery } from "@tanstack/react-query";
import { getUserStaticIpInfo } from "@/actions/staticIpInfo";
export function useUserStaticIpInfo(username: string) {
  return useQuery({
    queryKey: ["userStaticIpInfo", username],
    queryFn: () => getUserStaticIpInfo(username),
    enabled: !!username,
  });
}
