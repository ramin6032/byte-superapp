import { Progress } from "antd";
import { useQuery } from "@tanstack/react-query";
import { IconBrandSpeedtest } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import {
  circleGagetSize,
  strokeColor,
  strokeWidth,
  trailColor,
} from "@/lib/constants";
import { getUserData } from "@/server/actions";

export default function BandWidthGaget() {
  const router = useRouter();
  const { data } = useQuery({
    queryKey: ["userData"],
    queryFn: () => getUserData(),
    staleTime: Infinity,
  });

  const user = data?.userInfo;

  const onClick = () => {
    if (user.serviceType !== "wifiMobilePishgaman")
      router.push("/bandwidthUpgrade");
  };

  return (
    <>
      <div
        className="position-relative pointer sparklergaget"
        onClick={onClick}
      >
        <p className="text-center fs-8 fw-medium">پهنای باند</p>

        <IconBrandSpeedtest
          stroke={1}
          size={30}
          className="bgGagetIcon position-absolute rounded-circle start-0 bottom-0 z-1"
        />

        <Progress
          type="circle"
          railColor={trailColor}
          strokeColor={strokeColor}
          percent={0}
          strokeWidth={strokeWidth}
          size={circleGagetSize}
          format={() => (
            <span className="ltr fw-medium textGaget fs-5">
              {`${user.serviceBandWidth / 1024}`}
              <small className="fs-7 fw-normal" style={{ paddingLeft: 2 }}>
                Mb/s
              </small>
            </span>
          )}
        />
      </div>
    </>
  );
}
