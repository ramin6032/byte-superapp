"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ServerActionResponse } from "@/actions/callApi";
import { refetchFirstTime, refetchSecondTime, refetchThirthTime } from "@/lib/constants";

export function useReserveActivation<T>(
  username: string,
  action: (payload: T) => Promise<ServerActionResponse<unknown>>,
  errorMessage: string,
) {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: async (payload: T) => {
      const result = await action(payload);
      if (!result.ok) {
        throw new Error(result.message || errorMessage);
      }
      return result;
    },
    onSuccess: async () => {
      const refresh = () => Promise.all([
        queryClient.invalidateQueries({ queryKey: ["userInfo", username] }),
        queryClient.invalidateQueries({ queryKey: ["userCreditInfo", username] }),
        queryClient.invalidateQueries({ queryKey: ["userSparklerInfo", username] }),
        queryClient.invalidateQueries({ queryKey: ["userStaticIpInfo", username] }),
      ]);
      await refresh();
      // Activation finishes asynchronously; refresh the same subscription after closing the dialog too.
      for (const delay of [refetchFirstTime, refetchSecondTime, refetchThirthTime]) {
        setTimeout(() => { void refresh(); }, delay);
      }
    },
  });
}
