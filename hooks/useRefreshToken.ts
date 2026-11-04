/**
 * هوک رفرش توکن دسترسی.
 *
 * اکشن `refreshToken` را از طریق `useMutation` از TanStack Query صدا می‌زند و
 * وضعیت بارگذاری، خطا و نتیجه را مدیریت می‌کند.
 *
 * @returns شیء حاوی متد `refresh` و وضعیت‌های `isPending`، `isError`، `error`، `data`
 */
import { useMutation } from "@tanstack/react-query";
import { refreshToken } from "@/actions/authActions";
import type { ServerActionResponse } from "@/actions/callApi";

export type UseRefreshTokenReturn = {
  refresh: (
    token: string,
  ) => Promise<ServerActionResponse<{ token?: string }> | undefined>;
  isPending: boolean;
  isError: boolean;
  error: string | null;
  data: { token?: string } | undefined;
  reset: () => void;
};

export function useRefreshToken(): UseRefreshTokenReturn {
  const mutation = useMutation({
    mutationFn: (token: string) => refreshToken(token),
  });

  const refresh = async (
    token: string,
  ): Promise<ServerActionResponse<{ token?: string }> | undefined> => {
    const result = await mutation.mutateAsync(token);
    return result;
  };

  return {
    refresh,
    ...mutation,
    error: mutation.isError
      ? "خطا در انجام عملیات "
      : !mutation.data?.ok && mutation.data?.message
        ? mutation.data.message
        : "",
    data: mutation.data?.ok ? mutation.data.data : undefined,
  };
}
