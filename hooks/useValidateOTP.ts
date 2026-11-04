"use client";

import { useMutation } from "@tanstack/react-query";
import { validateOTP } from "@/actions/authActions";

/**
 * Provides mutation state and executes OTP validation through a Server Action.
 */
export function useValidateOTP() {
  const mutation = useMutation({
    mutationFn: ({
      cellPhone,
      secret,
    }: {
      cellPhone: string;
      secret: string;
    }) => validateOTP({ cellPhone, secret }),
  });

  return {
    verifyOTP: mutation.mutateAsync,
    ...mutation,
  };
}
