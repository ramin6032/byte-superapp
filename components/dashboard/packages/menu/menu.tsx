import Link from "next/link";
import {
  BatteryMedium,
  BedDouble,
  Gauge,
  Globe,
  Rocket,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import {
  getPackageHref,
  packageKinds,
  packageTitles,
  type PackageKind,
} from "../packageRoutes";

const icons: Record<PackageKind, LucideIcon> = {
  traffic: BatteryMedium,
  service: UserRound,
  freenight: BedDouble,
  sparkler: Rocket,
  bandwidth: Gauge,
  staticIp: Globe,
};

export default function Menu({
  username,
  activeSegment,
}: {
  username: string;
  activeSegment: PackageKind;
}) {
  return (
    <nav aria-label="میان‌بر بسته‌ها" className=" shrink-0 rounded-2xl p-2">
      <div className="scrollbar-hide flex w-full justify-between md:justify-center  md:gap-2 overflow-x-auto">
        {packageKinds.map((kind) => {
          const Icon = icons[kind];
          const active = kind === activeSegment;
          return (
            <Link
              key={kind}
              href={getPackageHref(username, kind)}
              aria-current={active ? "page" : undefined}
              style={{ color: "#5b6d86" }}
              className={`flex  md:min-w-28  shrink-0 flex-col items-center gap-2 rounded-xl px-2 md:px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C6FFF] ${active ? "bg-[#EAF2FF] text-[#0C6FFF]" : "text-[#52759F] hover:bg-[#F3F7FE]"}`}
            >
              <Icon size={23} strokeWidth={1.2} aria-hidden="true" />

              <span className="text-[10px] hidden md:block">
                {packageTitles[kind].long}
              </span>

              <span className="text-[10px] md:hidden">
                {packageTitles[kind].short}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
