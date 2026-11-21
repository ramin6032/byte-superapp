"use client";

import { useState } from "react";
import { Modal } from "antd";
import { CircleUserRound, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import ServiceReserve from "../../operations/reserveServices/service";
import Gaget, {
  numberFormat,
  reserveCount,
  type UserGagetProps,
} from "./Gaget";
import { ModalDecoration } from "./GagetModals";

export default function ReserveServiceGaget({ user }: UserGagetProps) {
  const [openModal, setOpenModal] = useState(false);
  const router = useRouter();
  const count = reserveCount(user.reserveServices);
  const value = user.reserveServiceStatus
    ? count === undefined
      ? "دارد"
      : numberFormat.format(count)
    : "ندارد";

  return (
    <>
      <Gaget
        label="سرویس رزرو"
        icon={UserRound}
        iconSize={32}
        value={value}
        percent={user.reserveServiceStatus ? 100 : 0}
        segmented
        opensDialog={user.reserveServiceStatus}
        onClick={() => {
          if (user.reserveServiceStatus) setOpenModal(true);
          else if (user.serviceType !== "wifiMobilePishgaman")
            router.push("/service");
        }}
        disabled={user.serviceType === "wifiMobilePishgaman"}
        format={
          user.reserveServiceStatus && count !== undefined ? (
            <span className="mx-auto flex size-[50px] items-center justify-center rounded-full bg-[#E3F2FD] text-lg font-medium text-[#0D47A1]">
              {value}
            </span>
          ) : undefined
        }
        buttonLabel="تمدید سرویس"
      />
      <Modal
        open={openModal}
        onCancel={() => setOpenModal(false)}
        title={<span className="sr-only">فعالسازی سرویس رزرو</span>}
        footer={null}
        centered
        closeIcon={false}
        destroyOnHidden
      >
        <div className="relative z-10 mt-5">
          <ServiceReserve user={user} />
        </div>
        <ModalDecoration icon={CircleUserRound} />
      </Modal>
    </>
  );
}
