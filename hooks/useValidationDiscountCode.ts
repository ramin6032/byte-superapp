"use client";

import { useMutation } from "@tanstack/react-query";
import { validationDiscountCode } from "@/actions/validationDiscountCodeAction";

export function useValidationDiscountCode() {
  const mutation = useMutation({
    mutationKey: ["validationDiscountCode"],
    retry: false,
    mutationFn: async (payload: Parameters<typeof validationDiscountCode>[0]) => {
      const result = await validationDiscountCode(payload);
      if (!result.ok) throw new Error(result.message);
      return result;
    },
  });
  return { validate: mutation.mutateAsync, ...mutation };
}
