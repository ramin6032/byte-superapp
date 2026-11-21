"use client";

import { useMutation } from "@tanstack/react-query";
import { loginByIpAddress } from "@/actions/loginByIpAction";

export function useLoginByIpAddress() {
  const mutation = useMutation({
    mutationKey: ["loginByIpAddress"],
    retry: false,
    mutationFn: async (payload: Parameters<typeof loginByIpAddress>[0]) => {
      const result = await loginByIpAddress(payload);
      if (!result.ok) throw new Error(result.message);
      return result;
    },
  });
  return { login: mutation.mutateAsync, ...mutation };
}
