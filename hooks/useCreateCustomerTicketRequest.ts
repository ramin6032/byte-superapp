"use client";

import { useMutation } from "@tanstack/react-query";
import { createCustomerTicketRequest } from "@/actions/customerTicketAction";

export function useCreateCustomerTicketRequest() {
  const mutation = useMutation({
    mutationKey: ["createCustomerTicketRequest"],
    retry: false,
    mutationFn: async (payload: Parameters<typeof createCustomerTicketRequest>[0]) => {
      const result = await createCustomerTicketRequest(payload);
      if (!result.ok) throw new Error(result.message);
      return result;
    },
  });
  return { submit: mutation.mutateAsync, ...mutation };
}
