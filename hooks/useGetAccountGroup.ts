"use client";

import { useQuery } from "@tanstack/react-query";
import { getAccountGroup } from "@/actions/pwaDataBase/getAccountGroup";
import type { AccountGroupRow } from "@/actions/pwaDataBase/getAccountGroup";

export function useGetAccountGroup(primaryUser: string | null) {
  const query = useQuery({
    queryKey: ["accountGroup", primaryUser],
    queryFn: () => getAccountGroup({ primaryUser }),
    enabled: !!primaryUser,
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

export type { AccountGroupRow };