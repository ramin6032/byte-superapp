"use client";

import type { UserInfoResponse } from "@/actions/userInfoAction";
import { useUserInfo } from "@/hooks/useUserInfo";
import { useUserServicesStore } from "@/stores/useUserServicesStore";

export function useOperationUser(providedUser?: UserInfoResponse | null) {
  const active = useUserServicesStore((state) => state.activeService);
  const username = providedUser?.netAccUsername || active?.username || "";
  const query = useUserInfo(providedUser ? "" : username);
  const user = providedUser || (query.data?.ok ? query.data.data : undefined);

  return {
    user,
    username,
    isLoading: !providedUser && query.isLoading,
    error: providedUser ? "" : query.error,
  };
}
