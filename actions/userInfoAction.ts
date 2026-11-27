"use server";
import { callCrmApi, isFetchError, ServerActionResponse } from "./callApi";
import { errorLog } from "./errorLog";

/**
 * پاسخ درخواست اطلاعات کاربر (getUserInfo).
 */
export type UserInfoResponse = {
  wirelessAntennas: string;
  wirelessPopsites: string;
  serviceCategory: string;
  complexID: string;
  customerType: string;
  serviceFlags: string;
  hasStaticIp: boolean;
  staticIpAddress: string | null;
  providerID: string;
  intUserID: string;
  personType: string;
  companyName: string;
  companyCell: string;
  companyNationalID: string;
  companyEconomicalNum: string;
  userNameFamily: string;
  birthDate: string;
  jalaliBirthDate: string;
  memberCell: string;
  memberTel: string;
  memberAddress: string;
  gender: string;
  cityID: string;
  isClubRegistration: number;
  nationalCode: string;
  activationReserveServiceInProgress: boolean;
  serviceType: string;
  serviceTotalTraffic: string;
  serviceGroup: string;
  useType: string;
  customerServiceType: string;
  sparklerStatus: boolean;
  reserveSparklerStatus: boolean;
  isExpired: boolean;
  activeSparkler: unknown;
  reserveSparkler: Array<{
    sparklerID: string;
    memberSparklersID: string;
    sparklerName: string;
    sparklerValidityTime: boolean;
    sparklerExpirationDate: string;
    sparklerTraffic: number;
  }>;
  reserveServiceStatus: boolean;
  reserveServices: string;
  freeNightStatus: boolean;
  serviceTypeID: string;
  serviceBandWidth: string;
  serviceStartDate: string;
  serviceExpireDate: string;
  jalaliNextCharge: string;
  gorgianNextCharge: string;
  gorgianServiceStartDate: string;
  gorgianServiceExpireDate: string;
  serviceTitle: string;
  serviceValidityTime: string;
  totalServiceDays: string;
  remainedDays: string;
  userLocatiton: {
    latitude: string;
    longitude: string;
  };
  remoteIp: string;
  assignIp: string | null;
  onlineStatus: boolean;
  netAccUsername: string;
  netAccPassword: string;
  ignoreNotification: string;
  use128kb: number;
  tciID: number;
};

/**
 * دریافت اطلاعات کاربر بر اساس نام کاربری.
 *
 * @param username - نام کاربری (netAccUsername)
 * @returns نتیجه دریافت اطلاعات کاربر
 */
export async function getUserInfo(
  username: string,
): Promise<ServerActionResponse<UserInfoResponse | null>> {
  try {
    const api = await callCrmApi<UserInfoResponse>("getUserInfo", {
      username,
    });

    if (api.result === 1) {
      return { ok: true, data: api.response };
    }

    return {
      ok: false,
      message: api.message || "اطلاعات کاربر یافت نشد.",
    };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "userInfoAction.getUserInfo",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { username },
    });

    if (isFetchError(error))
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );

    throw new Error("دریافت اطلاعات کاربر با شکست مواجه شد.");
  }
}
