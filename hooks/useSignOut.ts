"use client";
import { useMutation } from "@tanstack/react-query";
import { signOut } from "@/actions/authActions";
export function useSignOut() {
  const mutation = useMutation({ mutationFn: () => signOut() });
  return { signOut: mutation.mutateAsync, ...mutation };
}