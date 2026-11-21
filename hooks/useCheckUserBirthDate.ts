"use client";

import { useQuery } from "@tanstack/react-query";
import { checkUserBirthDate } from "@/actions/checkUserBirthDateAction";

export function useCheckUserBirthDate(intUserID: string) {
  return useQuery({
    queryKey: ["checkUserBirthDate", intUserID],
    queryFn: () => checkUserBirthDate(intUserID),
    enabled: Boolean(intUserID),
  });
}
