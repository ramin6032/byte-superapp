/**
 * هوک ایجاد کد یکبار مصرف (OTP).
 *
 * اکشن `createOTP` را از طریق `useMutation` از TanStack Query صدا می‌زند و
 * وضعیت بارگذاری، خطا و نتیجه را مدیریت می‌کند.
 *
 * @returns شیء حاوی متد `sendOTP` و وضعیت‌های `isPending`، `isError`، `error`، `data`
 */
import { useMutation } from "@tanstack/react-query";
import { createOTP } from "@/actions/authActions";

export function useCreateOTP() {
  const mutation = useMutation({
    mutationKey: ["createOTP"],
    mutationFn: (cellPhone: string) => createOTP(cellPhone),
  });

  return {
    sendOTP: mutation.mutateAsync,
    ...mutation,
  };
}
