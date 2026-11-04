"use client";
import { useQuery } from "@tanstack/react-query";
import { getActiveDiscountCode } from "@/actions/discountCode";
export function useActiveDiscountCode(username: string) {
  return useQuery({ queryKey: ["activeDiscountCode", username], queryFn: () => getActiveDiscountCode(username), enabled: !!username });
}