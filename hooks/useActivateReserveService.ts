"use client";

import { activateReserveService } from "@/actions/activateReserveServiceAction";
import { lang } from "@/lib/constants";
import { useReserveActivation } from "./useReserveActivation";

export function useActivateReserveService(username: string) {
  const mutation = useReserveActivation(username, activateReserveService, lang.serviceReserve.errorAlert);
  return { activate: mutation.mutateAsync, ...mutation };
}
