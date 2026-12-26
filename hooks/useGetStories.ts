"use client";

import { useQuery } from "@tanstack/react-query";
import { getStories } from "@/actions/pwaDataBase/getStories";
import type { StoryRow } from "@/actions/pwaDataBase/getStories";

export function useGetStories() {
  const query = useQuery({
    queryKey: ["stories"],
    queryFn: () => getStories(),
    staleTime: Infinity,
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

export type { StoryRow };