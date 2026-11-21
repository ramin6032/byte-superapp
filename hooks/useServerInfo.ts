"use client";
import { useQuery } from "@tanstack/react-query";
import { getSystemVariables } from "@/actions/systemVariablesAction";

export function useServerInfo() {
  const query = useQuery({
    queryKey: ["serverInfo"],
    queryFn: () => getSystemVariables(),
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
