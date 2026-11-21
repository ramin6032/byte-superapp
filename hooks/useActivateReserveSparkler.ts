"use client";

import { activateReserveSparkler } from "@/actions/activateReserveSparklerAction";
import { lang } from "@/lib/constants";
import { useReserveActivation } from "./useReserveActivation";

export function useActivateReserveSparkler(username: string) {
  const mutation = useReserveActivation(username, activateReserveSparkler, lang.sparklerReserve.errorAlert);
  return { activate: mutation.mutateAsync, ...mutation };
}
