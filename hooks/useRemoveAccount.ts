"use client";

import { useMutation } from "@tanstack/react-query";
import { removeAccount } from "@/actions/pwaDataBase/removeAccount";
import type { RemoveAccountParams } from "@/actions/pwaDataBase/removeAccount";

export function useRemoveAccount() {
  const mutation = useMutation({
    mutationKey: ["removeAccount"],
    mutationFn: (params: RemoveAccountParams) => removeAccount(params),
  });

  return {
    removeAccount: mutation.mutateAsync,
    ...mutation,
  };
}