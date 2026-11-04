"use client";
import { useQuery } from "@tanstack/react-query";
import { getUserInfo } from "@/actions/userInfoAction";
export function useUserInfo(username: string) {
  const query = useQuery({
    queryKey: ["userInfo", username],
    queryFn: () => getUserInfo(username),
    enabled: !!username,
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
