"use client";

import { useQuery } from "@tanstack/react-query";
import { getAppStatus } from "@/actions/pwaDataBase/getAppStatus";
import type { AppStatusResult } from "@/actions/pwaDataBase/getAppStatus";

export function useGetAppStatus() {
  const query = useQuery({
    queryKey: ["appStatus"],
    queryFn: () => getAppStatus(),
    staleTime: 60 * 1000,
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

export type { AppStatusResult };