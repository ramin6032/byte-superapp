"use client";
import { useQuery } from "@tanstack/react-query";
import { getUserTransactionReport } from "@/actions/transactionReport";
export function useUserTransactionReport(username: string, nationalCode: string, start: string, end: string) {
  return useQuery({ queryKey: ["userTransactionReport", username, nationalCode, start, end], queryFn: () => getUserTransactionReport(username, nationalCode, start, end), enabled: !!username });
}