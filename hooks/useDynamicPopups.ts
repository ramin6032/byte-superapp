"use client";

import { useQuery } from "@tanstack/react-query";
import { getPopups } from "@/actions/pwaDataBase/getPopups";
import type { PopupRow } from "@/actions/pwaDataBase/getPopups";

export function useDynamicPopups() {
  return useQuery<{ ok: boolean; data: PopupRow[] | null; error: string }>({
    queryKey: ["dynamicPopups"],
    queryFn: async () => {
      const response = await getPopups();

      if (response.ok) {
        return { ok: true, data: response.data ?? null, error: "" };
      }

      return {
        ok: false,
        data: null,
        error: response.message || "خطا در دریافت پاپ-ap ها",
      };
    },
    staleTime: Infinity,
  });
}