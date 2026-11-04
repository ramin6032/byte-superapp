/**
 * هوک دیکد کردن توکن برای دریافت اطلاعات کاربر.
 *
 * اکشن `decodeToken` را از طریق `useMutation` از TanStack Query صدا می‌زند و
 * وضعیت بارگذاری، خطا و نتیجه را مدیریت می‌کند.
 *
 *  * @returns شیء حاوی متد `decode` و وضعیت‌های `isPending`، `isError`، `error`، `data`
 */
import { useMutation } from "@tanstack/react-query";
import { decodeToken } from "@/actions/authActions";

export function useDecodeToken() {
  const mutation = useMutation({
    mutationFn: (token: string) => decodeToken(token),
  });

  return {
    decodeToken: mutation.mutateAsync,
    ...mutation,
  };
}
