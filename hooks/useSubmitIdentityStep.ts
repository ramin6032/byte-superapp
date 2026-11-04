"use client";
import { useMutation } from "@tanstack/react-query";
import { submitIdentityStep } from "@/actions/internetRequestActions";
export function useSubmitIdentityStep() {
  const mutation = useMutation({ mutationFn: (values: Parameters<typeof submitIdentityStep>[0]) => submitIdentityStep(values) });
  return { submit: mutation.mutateAsync, ...mutation };
}