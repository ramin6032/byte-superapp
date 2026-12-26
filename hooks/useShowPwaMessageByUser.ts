"use client";

import { useMutation } from "@tanstack/react-query";
import { showPwaMessageByUser } from "@/actions/showPwaMessageByUserAction";

export function useShowPwaMessageByUser(intUserID?: number) {
  return useMutation({
    mutationKey: ["showPwaMessageByUser"],
    mutationFn: (intMessageID: number) => {
      if (!intUserID) {
        return Promise.reject(
          new Error("شناسه کاربر برای مشاهده پیام معتبر نیست."),
        );
      }

      return showPwaMessageByUser({ intUserID, intMessageID });
    },
  });
}