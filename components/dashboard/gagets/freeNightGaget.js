import { Progress } from "antd";
import { IconBed } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  circleGagetSize,
  strokeColor,
  strokeWidth,
  trailColor,
} from "@/lib/constants";
import { getUserData } from "@/server/actions";

export default function FreeNightGaget() {
  const router = useRouter();
  const { data } = useQuery({
    queryKey: ["userData"],
    queryFn: () => getUserData(),
    staleTime: Infinity,
  });
  const user = data?.userInfo;

  return (
    <div
      className="position-relative pointer"
      onClick={() => {
        if (user.serviceType !== "wifiMobilePishgaman")
          router.push("/freeNight");
      }}
    >
      <p className="text-center fs-8 fw-medium">رایگان شبانه</p>
      <IconBed
        stroke={0.75}
        size={30}
        className="bgGagetIcon position-absolute rounded-circle start-0 bottom-0 z-1"
      />

      <Progress
        type="circle"
        railColor={trailColor}
        strokeColor={strokeColor}
        percent={user?.freeNightStatus ? 100 : 0}
        strokeWidth={strokeWidth}
        size={circleGagetSize}
        format={() =>
          user?.freeNightStatus ? (
            <span className="ltr fw-medium gaget-text-color fs-6">فعال</span>
          ) : (
            <span className="ltr textGaget fw-medium  fs-6">ندارد</span>
          )
        }
      />
    </div>
  );
}
