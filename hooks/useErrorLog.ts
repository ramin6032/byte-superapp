"use client";
import { useMutation } from "@tanstack/react-query";
import { errorLog } from "@/actions/errorLog";
export function useErrorLog() {
  const mutation = useMutation({ mutationFn: (payload: Parameters<typeof errorLog>[0]) => errorLog(payload) });
  return { logError: mutation.mutateAsync, ...mutation };
}