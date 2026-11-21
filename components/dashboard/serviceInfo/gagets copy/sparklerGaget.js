import { Progress, Modal, Badge } from "antd";
import { IconRocket } from "@tabler/icons-react";
import { convertToPercent } from "@/lib/functions";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import SparklerReserve from "../operations/reserveServices/sparkler";
import { useRouter } from "next/navigation";
import SparklerInformation from "../operations/info/sparkler";
import {
  activeGap,
  activeStrokeWidth,
  circleGagetSize,
  gap,
  stepsCount,
  strokeColor,
  strokeWidth,
  trailColor,
} from "@/lib/constants";
import { getUserData } from "@/server/actions";

export default function SparklerGaget() {
  const [openModal, setOpenModal] = useState(false);
  const router = useRouter();
  const { data } = useQuery({
    queryKey: ["userData"],
    queryFn: () => getUserData(),
    staleTime: Infinity,
  });
  const user = data?.userInfo;
  const sparkler = data?.userSparkler;

  const onClick = () => {
    if (sparkler?.activeSparklerStatus || sparkler?.reserveSparklerStatus) {
      setOpenModal(true);
    } else {
      if (user.serviceType !== "wifiMobilePishgaman") router.push("/sparkler");
    }
  };

  return (
    <>
      <div
        className="position-relative pointer sparklergaget"
        onClick={onClick}
      >
        <p className="text-center fs-8 fw-medium">
          {sparkler?.activeSparklerStatus ? "فشفشه فعال" : "فشفشه رزرو"}
        </p>

        <IconRocket
          stroke={0.75}
          size={32}
          className="position-absolute bgGagetIcon rounded-circle  z-1 sparklerIcon"
          style={{ left: "-5px", bottom: "-5px" }}
        />

        {/* هم فشفشه فعال و هم فشفشه رزرو دارد */}
        {user?.reserveSparklerStatus && user?.sparklerStatus ? (
          <Badge
            count={user.reserveSparkler.length}
            color="gold"
            className="position-absolute rounded-circle text-black z-1"
          />
        ) : null}

        <Progress
          type="circle"
          steps={{
            count: stepsCount,
            gap: sparkler?.activeSparklerStatus ? activeGap : gap,
          }}
          percent={
            sparkler?.activeSparklerStatus
              ? convertToPercent({
                  value: sparkler?.activeSparkler?.sparklerRemaindCredit,
                  total: parseInt(sparkler?.activeSparkler?.sparklerTraffic),
                })
              : user?.reserveSparklerStatus
              ? 100
              : 0
          }
          strokeColor={strokeColor}
          strokeWidth={
            sparkler?.activeSparklerStatus ? activeStrokeWidth : strokeWidth
          }
          railColor={trailColor}
          size={circleGagetSize}
          format={() =>
            sparkler?.activeSparklerStatus ? (
              <span className="ltr fw-bold gaget-text-color fs-6">
                {Math.round(
                  sparkler?.activeSparkler?.sparklerRemaindCredit / 1024
                )}
                <small
                  className="fs-8 fw-normal ms-1"
                  style={{ paddingRight: 2 }}
                >
                  GB
                </small>
              </span>
            ) : user?.reserveSparklerStatus ? (
              <p
                className="fs-4 fw-medium rounded-circle p-3 mx-auto"
                style={{
                  width: 50,
                  height: 50,
                  background: "#e3f2fd",
                  color: "#0D47A1",
                }}
              >
                {user?.reserveSparkler.length}
              </p>
            ) : (
              <span className="ltr fw-medium textGaget fs-6">ندارد</span>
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
        {sparkler?.activeSparklerStatus ? (
          <SparklerInformation />
        ) : (
          <div className="z-1 position-relative mt-3">
            <SparklerReserve />
          </div>
        )}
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
          <IconRocket
            stroke={0.4}
            color={sparkler?.activeSparklerStatus ? "#1565c0 " : "#999 "}
            size={100}
            className="position-absolute z-1"
            style={{ top: -25, left: 10 }}
            fill="#fff"
          />
        </div>
      </Modal>
    </>
  );
}
