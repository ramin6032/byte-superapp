"use client";
import { useMutation } from "@tanstack/react-query";
import { submitServiceStep } from "@/actions/internetRequestActions";
export function useSubmitServiceStep() {
  const mutation = useMutation({ mutationFn: (values: Parameters<typeof submitServiceStep>[0]) => submitServiceStep(values) });
  return { submit: mutation.mutateAsync, ...mutation };
}