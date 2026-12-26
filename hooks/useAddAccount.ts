"use client";

import { useMutation } from "@tanstack/react-query";
import { addAccount } from "@/actions/pwaDataBase/addAccount";
import type { AddAccountParams } from "@/actions/pwaDataBase/addAccount";

export function useAddAccount() {
  const mutation = useMutation({
    mutationKey: ["addAccount"],
    mutationFn: (params: AddAccountParams) => addAccount(params),
  });

  return {
    addAccount: mutation.mutateAsync,
    ...mutation,
  };
}