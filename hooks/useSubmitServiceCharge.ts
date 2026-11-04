"use client";
import { useMutation } from "@tanstack/react-query";
import { submitServiceCharge } from "@/actions/serviceChargeActions";
export function useSubmitServiceCharge() {
  const mutation = useMutation({ mutationFn: (values: Parameters<typeof submitServiceCharge>[0]) => submitServiceCharge(values) });
  return { submit: mutation.mutateAsync, ...mutation };
}