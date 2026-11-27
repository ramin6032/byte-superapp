import type { UserInfoResponse } from "@/actions/userInfoAction";
import type { PackageKind } from "../packageRoutes";
import { packageFlag, packageNumber, type PackageRecord } from "../packageUtils";

export type PackagePayment = {
  kind: PackageKind;
  operation: string;
  packageID?: string;
  masterWorkflowID?: string;
  validityTime?: number;
  requestIpTime?: number;
  changeType?: 1 | 2;
  newServiceSpeed?: number;
  discountCodeStatus?: boolean;
  disabled?: boolean;
};

export type AppliedDiscount = {
  code: string;
  discountPrice: number;
  discountCodeID: string;
  discountTblID: string;
};

export function paymentIdentifier(value: unknown) {
  return typeof value === "string" || typeof value === "number" ? String(value).trim() : "";
}

export function getPackagePayment(kind: PackageKind, user: UserInfoResponse, item: PackageRecord): PackagePayment | undefined {
  if (kind === "freenight") return { kind, operation: "changeServiceToUp", changeType: 1 };
  if (kind === "bandwidth") {
    const speed = packageNumber(item.speed);
    return speed !== null && speed > 0
      ? { kind, operation: "changeServiceToUp", changeType: 2, newServiceSpeed: speed }
      : undefined;
  }
  if (kind === "staticIp") {
    const months = packageNumber(item.requestIpTime);
    return months !== null && months > 0
      ? { kind, operation: "customerBuyIp", requestIpTime: months }
      : undefined;
  }

  const packageID = paymentIdentifier(item.ID);
  if (!packageID) return undefined;
  const family = user.serviceType.startsWith("adsl") ? "adsl"
    : user.serviceType.startsWith("wireless") ? "wireless"
      : user.serviceType.startsWith("wifiMobile") ? "mobile" : undefined;
  if (!family || (family === "mobile" && kind !== "traffic")) return undefined;

  const sales = {
    traffic: {
      adsl: { operation: "adslBuyTraffic", workflow: "109" },
      wireless: { operation: "wirelessBuyTraffic", workflow: "141" },
      mobile: { operation: "wifiMobileBuyTraffic", workflow: "134" },
    },
    service: {
      adsl: { operation: "adslRenewService", workflow: "108" },
      wireless: { operation: "wirelessRenewService", workflow: "144" },
      mobile: undefined,
    },
    sparkler: {
      adsl: { operation: "adslBuySparkler", workflow: "131" },
      wireless: { operation: "wirelessBuySparkler", workflow: "160" },
      mobile: undefined,
    },
  };
  const sale = sales[kind][family];
  if (!sale) return undefined;
  return {
    kind,
    operation: sale.operation,
    masterWorkflowID: sale.workflow,
    packageID,
    validityTime: kind === "service" ? packageNumber(item.validityTime) ?? undefined : undefined,
    discountCodeStatus: packageFlag(item.isActiveDiscountCode),
    disabled: packageFlag(item.packageLimitation),
  };
}
