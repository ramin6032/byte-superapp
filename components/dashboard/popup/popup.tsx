"use client";
import BirthdayModal from "./birthday/birthday";
import DynamicPopup from "./dynamic/dynamic";
import ExpiredDiscountcode from "./expiredDiscountcode/expiredDiscountcode";
import LoyalityDiscount from "./loyalityDiscount/loyalityDiscount";
import Messages from "./messages/messages";
import { useUserServicesStore } from "@/stores/useUserServicesStore";

export default function Popup() {
  const activeService = useUserServicesStore((s) => s.activeService);
  const username = activeService?.username ?? "";

  return (
    <>
      <Messages username={username} />
      <BirthdayModal username={username} />
      <DynamicPopup />
      <ExpiredDiscountcode username={username} />
      <LoyalityDiscount username={username} />
    </>
  );
}
