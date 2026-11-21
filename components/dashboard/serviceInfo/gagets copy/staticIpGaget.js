import { Progress, Modal, Badge, Alert } from "antd";
import { convertToPercent } from "@/lib/functions";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { IconWorld } from "@tabler/icons-react";
import { getUserData, getUserStaticIpInfo } from "@/server/actions";
import { useRouter } from "next/navigation";
import IPInformation from "../operations/info/ip";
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

export default function StaticIpGaget() {
  const [openModal, setOpenModal] = useState(false);
  const router = useRouter();
  const { data } = useQuery({
    queryKey: ["staticIpInfo"],
    queryFn: () => getUserStaticIpInfo(),
    staleTime: Infinity,
  });

  const userData = useQuery({
    queryKey: ["userData"],
    queryFn: () => getUserData(),
    staleTime: Infinity,
  });

  const staticIp = data;
  const userInfo = userData.data?.userInfo;

  const onClick = () => {
    if (staticIp?.reserveSparklerStatus || staticIp?.hasStaticIp) {
      setOpenModal(true);
    } else {
      if (userInfo.serviceType !== "wifiMobilePishgaman")
        router.push("/staticIp");
    }
  };

  return (
    <>
      <div
        className="position-relative pointer sparklergaget"
        onClick={onClick}
      >
        <p className="text-center fs-8 fw-medium">آی پی ثابت</p>

        <IconWorld
          stroke={0.75}
          size={28}
          className="bgGagetIcon position-absolute rounded-circle start-0 bottom-0 z-1 sparklerIcon"
        />

        {/* هم آی پی فعال و هم آی پی رزرو دارد */}
        {staticIp?.hasReserveStaticIp && staticIp?.hasStaticIp ? (
          <Badge
            count={1}
            color="gold"
            className="position-absolute rounded-circle text-black z-1"
          />
        ) : null}

        <Progress
          type="circle"
          steps={{
            count: stepsCount,
            gap: staticIp?.hasStaticIp ? activeGap : gap,
          }}
          percent={
            staticIp?.hasStaticIp
              ? convertToPercent({
                  value: staticIp?.staticIpRemindDays,
                  total: staticIp?.totalStaticIpDays,
                })
              : 0
          }
          strokeColor={strokeColor}
          strokeWidth={staticIp?.hasStaticIp ? activeStrokeWidth : strokeWidth}
          railColor={trailColor}
          size={circleGagetSize}
          format={() =>
            staticIp?.hasStaticIp ? (
              staticIp?.staticIpRemindDays === 1 ? (
                <span className="ltr fw-bold gaget-text-color fs-6">
                  فقط امروز
                </span>
              ) : (
                <span className="ltr fw-bold gaget-text-color fs-6">
                  {staticIp?.staticIpRemindDays}
                  <small className="fs-8 fw-normal ms-1 d-block">
                    روز دیگر
                  </small>
                </span>
              )
            ) : (
              <span className="ltr fw-medium textGaget fs-6">ندارد</span>
            )
          }
        />
      </div>

      {staticIp?.hasStaticIp && (
        <Modal
          open={openModal}
          onCancel={() => setOpenModal(false)}
          footer={false}
          centered
          closeIcon={false}
        >
          <IPInformation />
          {staticIp?.hasReserveStaticIp && (
            <Alert
              description="شما دارای آی پی ثابت رزرو می باشید"
              type="info"
              style={{ padding: ".5rem", marginTop: "1rem" }}
              showIcon
            />
          )}

          <div
            className="position-absolute  mx-auto text-center  z-0"
            style={{
              top: -40,
              left: 0,
              right: 0,
              width: 100,
              height: 100,
              borderRadius: "50%",
              background: "#fff",
            }}
          >
            <IconWorld
              stroke={0.4}
              color={staticIp?.hasStaticIp ? "#1565c0 " : "#999 "}
              size={100}
              className="position-absolute z-1"
              style={{ top: 0, left: 0, right: 0 }}
            />
          </div>
        </Modal>
      )}
    </>
  );
}
