"use client";

import { create } from "zustand";
import type { DecodeTokenUserService } from "@/actions/authActions";
import { devtools } from "zustand/middleware";

export type UserService = DecodeTokenUserService;

type UserServicesState = {
  userServices: UserService[];
  activeService: UserService | null;
  setUserServices: (userServices: UserService[]) => void;
  setActiveService: (service: UserService | null) => void;
  clearUserServices: () => void;
};

export const useUserServicesStore = create<UserServicesState>()(
  devtools(
    (set) => ({
      userServices: [],
      activeService: null,
      setUserServices: (userServices) =>
        set({ userServices }, false, "userServices/set"),
      setActiveService: (service) =>
        set({ activeService: service }, false, "userServices/setActive"),
      clearUserServices: () =>
        set({ userServices: [], activeService: null }, false, "userServices/clear"),
    }),
    {
      name: "UserServicesStore",
      enabled: process.env.NODE_ENV === "development",
    },
  ),
);
