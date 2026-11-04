/**
 * @file هوک کلاینت برای دسترسی به اطلاعات سرویس‌های کاربر از React Query.
 * داده‌های prefetch شده را مصرف می‌کند و در صورت نیاز، دریافت مجدد را
 * با تنظیمات مشترک query انجام می‌دهد. پس از موفقیت، Zustand را همگام
 * و در صورت ردشدن نشست، store را پاک و کاربر را به صفحه ورود هدایت می‌کند.
 */
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { useUserServicesStore } from "@/stores/useUserServicesStore";
import { getUserServices } from "@/actions/authActions";

export class UserServicesError extends Error {
  constructor(
    message: string,
    public readonly reason: "unauthorized" | "unavailable",
  ) {
    super(message);
    this.name = "UserServicesError";
  }
}

export const userServicesQueryKey = ["auth", "user-services"];

export function useUserServices(forceValidation = false) {
  const router = useRouter();
  const setUserServices = useUserServicesStore(
    (state) => state.setUserServices,
  );
  const clearUserServices = useUserServicesStore(
    (state) => state.clearUserServices,
  );
  const storedServices = useUserServicesStore((state) => state.userServices);
  const query = useQuery({
    queryKey: userServicesQueryKey,
    queryFn: async () => {
      const result = await getUserServices();
      if (!result.ok) {
        throw new UserServicesError(result.message, result.reason);
      }
      return result.data;
    },
    staleTime: 60 * 1000,
    retry: false,
    refetchOnMount: forceValidation ? "always" : true,
    enabled: forceValidation || storedServices.length === 0,
  });

  useEffect(() => {
    if (query.isSuccess && !query.isFetching) {
      setUserServices(query.data);
    }
    if (
      query.error instanceof UserServicesError &&
      query.error.reason === "unauthorized"
    ) {
      clearUserServices();
      router.replace("/login");
    }
  }, [
    query.data,
    query.error,
    query.isSuccess,
    query.isFetching,
    setUserServices,
    clearUserServices,
    router,
  ]);

  return query;
}
