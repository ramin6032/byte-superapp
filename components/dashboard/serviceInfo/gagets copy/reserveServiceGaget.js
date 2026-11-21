import { Progress, Modal } from "antd";
import { IconUserHexagon, IconUserCircle } from "@tabler/icons-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import ServicseReserve from "../operations/reserveServices/service";
import { useRouter } from "next/navigation";
import {
  circleGagetSize,
  gap,
  strokeColor,
  strokeWidth,
  trailColor,
} from "@/lib/constants";
import { getUserData } from "@/server/actions";

export default function ReserveServiceGaget() {
  const [openModal, setOpenModal] = useState(false);
  const router = useRouter();
  const { data } = useQuery({
    queryKey: ["userData"],
    queryFn: () => getUserData(),
    staleTime: Infinity,
  });
  const user = data?.userInfo;

  const onClick = () => {
    if (user.reserveServiceStatus) {
      setOpenModal(true);
    } else {
      if (user.serviceType !== "wifiMobilePishgaman") router.push("/service");
    }
  };

  return (
    <>
      <div
        className="position-relative pointer sparklergaget"
        onClick={onClick}
      >
        <p className="text-center fs-8 fw-medium">سرویس رزرو</p>

        <IconUserHexagon
          stroke={0.75}
          size={32}
          className="bgGagetIcon position-absolute rounded-circle start-0 bottom-0 z-1 sparklerIcon"
        />

        <Progress
          type="circle"
          steps={{
            count: 10,
            gap: gap,
          }}
          percent={user?.reserveServiceStatus ? 100 : 0}
          strokeColor={strokeColor}
          strokeWidth={strokeWidth}
          railColor={trailColor}
          size={circleGagetSize}
          format={() =>
            user?.reserveServiceStatus ? (
              <p
                className="fs-4 fw-medium rounded-circle p-3 mx-auto"
                style={{
                  width: 50,
                  height: 50,
                  background: "#e3f2fd",
                  color: "#0D47A1",
                }}
              >
                {user?.reserveServices?.length}
              </p>
            ) : (
              <span className="ltr textGaget fw-medium fs-6">ندارد</span>
            )
          }
        />
      </div>

      <Modal
        open={openModal}
        onCancel={() => setOpenModal(false)}
        footer={false}
        centered
        closeIcon={false}
        destroyOnHidden
      >
        <div className="z-1 position-relative mt-5">
          <ServicseReserve />
        </div>

        <div
          className="position-absolute  mx-auto text-center p-1 z-0"
          style={{
            top: -40,
            left: 0,
            right: 0,
            width: 100,
            height: 100,
            borderRadius: "50%",
          }}
        >
          <IconUserCircle
            stroke={0.4}
            color={"#999 "}
            size={100}
            className="position-absolute z-1"
            style={{ top: -5, left: 0 }}
          />
        </div>
      </Modal>
    </>
  );
}
