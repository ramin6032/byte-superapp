"use client";
import { useMutation } from "@tanstack/react-query";
import { submitServiceRenewal } from "@/actions/serviceRenewalActions";
export function useSubmitServiceRenewal() {
  const mutation = useMutation({ mutationFn: (values: Parameters<typeof submitServiceRenewal>[0]) => submitServiceRenewal(values) });
  return { submit: mutation.mutateAsync, ...mutation };
}