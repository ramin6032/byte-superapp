"use client";

import { useQuery } from "@tanstack/react-query";
import { getPwaMessage } from "@/actions/getPwaMessageAction";

export function usePwaMessages(intUserID?: number) {
  const query = useQuery({
    queryKey: ["pwaMessages", intUserID],
    queryFn: () => getPwaMessage(intUserID!),
    enabled: !!intUserID,
  });

  return {
    ...query,
    error: query.isError
      ? "خطا در انجام عملیات "
      : !query.data?.ok && query.data?.message
        ? query.data.message
        : "",
  };
}