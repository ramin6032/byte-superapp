"use client";

import { useUserServicesStore } from "@/stores/useUserServicesStore";
import { ReactNode, useEffect } from "react";

export default function SetActiveService({
  username,
  children,
}: {
  username: string | undefined;
  children: ReactNode;
}) {
  const storeServices = useUserServicesStore((state) => state.userServices);

  const setActiveService = useUserServicesStore(
    (state) => state.setActiveService,
  );

  useEffect(() => {
    if (storeServices.length) {
      const service = storeServices.find((s) => s.username === username);
      if (service) setActiveService(service);
    }
  }, [setActiveService, storeServices, username]);

  return children;
}
