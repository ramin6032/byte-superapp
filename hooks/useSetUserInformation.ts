"use client";

import { useMutation } from "@tanstack/react-query";
import { setUserInformation } from "@/actions/pwaDataBase/setUserInformation";
import type { SetUserInformationData } from "@/actions/pwaDataBase/setUserInformation";

export function useSetUserInformation() {
  const mutation = useMutation({
    mutationKey: ["setUserInformation"],
    mutationFn: (data: SetUserInformationData) => setUserInformation(data),
  });

  return {
    setUserInformation: mutation.mutateAsync,
    ...mutation,
  };
}