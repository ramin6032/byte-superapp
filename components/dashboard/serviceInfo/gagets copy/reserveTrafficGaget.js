import { Progress } from "antd";
import { IconBattery3 } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  circleGagetSize,
  strokeColor,
  strokeWidth,
  trailColor,
} from "@/lib/constants";
import { getUserData } from "@/server/actions";

export default function ReserveTrafficGaget() {
  const router = useRouter();
  const { data } = useQuery({
    queryKey: ["userData"],
    queryFn: () => getUserData(),
    staleTime: Infinity,
  });
  const credit = data?.userCredit;

  return (
    <div
      className="position-relative pointer"
      onClick={() => {
        router.push("/traffic");
      }}
    >
      <p className="text-center fs-8 fw-medium">ترافیک رزرو</p>
      <IconBattery3
        stroke={0.75}
        size={30}
        className="bgGagetIcon position-absolute rounded-circle start-0 bottom-0 z-1"
      />

      <Progress
        type="circle"
        railColor={trailColor}
        strokeColor={strokeColor}
        percent={credit?.deposit ? 100 : 0}
        strokeWidth={strokeWidth}
        size={circleGagetSize}
        format={() =>
          credit?.deposit ? (
            <p
              className="fs-4 fw-medium rounded-circle p-2 mx-auto d-flex flex-column"
              style={{
                width: 50,
                height: 50,
                background: "#e3f2fd",
                color: "#0D47A1",
              }}
            >
              <span className="fs-5">
                {`${Math.round(parseInt(credit?.deposit) / 1024)}`}
              </span>
              <small className="fs-8 fw-normal" style={{ paddingLeft: 2 }}>
                GB
              </small>
            </p>
          ) : (
            <span className="ltr fw-medium textGaget fs-6">ندارد</span>
          )
        }
      />
    </div>
  );
}
