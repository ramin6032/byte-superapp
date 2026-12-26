"use server";

import { cookies } from "next/headers";
import { db } from "./db";
import { errorLog } from "../errorLog";
import type { ServerActionResponse } from "../callApi";

export type SettingRow = {
  operation: string;
  enable: string | number;
  message: string;
};

export type AppStatusResult = {
  token: string;
  ramin: string;
  shopIsLock?: { status: number; message: string };
  sitraIsDown?: { status: number; message: string };
  userBugReport?: { status: number; message: string };
  userBugReportStatus?: number;
  adsl?: {
    trafficIsLock?: { status: number; message: string };
    serviceisLock?: { status: number; message: string };
    feshfesheIsLock?: { status: number; message: string };
    erteghaIsLock?: { status: number; message: string };
    ipIsLock?: { status: number; message: string };
    freeNightIsLock?: { status: number; message: string };
  };
  wireless?: {
    trafficIsLock?: { status: number; message: string };
    serviceisLock?: { status: number; message: string };
    feshfesheIsLock?: { status: number; message: string };
    erteghaIsLock?: { status: number; message: string };
    ipIsLock?: { status: number; message: string };
    freeNightIsLock?: { status: number; message: string };
  };
  clubIsLock?: { status: number; message: string };
};

//وضعیت وب اپ
export async function getAppStatus(): Promise<
  ServerActionResponse<AppStatusResult | null>
> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("jwt")?.value ?? "";

    const connection = await db.getConnection();
    try {
      const [rows] = await connection.query("SELECT * FROM setting");
      const settings = rows as unknown as SettingRow[];

      const result: AppStatusResult = {
        token,
        ramin: "ramin",
      };

      for (const row of settings) {
        const enable = parseInt(String(row.enable), 10);
        const msg = row.message;

        switch (row.operation) {
          case "shopIsLock":
            result.shopIsLock = { status: enable, message: msg };
            break;
          case "sitraIsDown":
            result.sitraIsDown = { status: enable, message: msg };
            break;
          case "userBugReport":
            result.userBugReport = { status: enable, message: msg };
            result.userBugReportStatus = enable;
            break;

          case "adslBuyTrafficIsLock":
            result.adsl ??= {};
            result.adsl.trafficIsLock = { status: enable, message: msg };
            break;
          case "adslBuyServiceIsLock":
            result.adsl ??= {};
            result.adsl.serviceisLock = { status: enable, message: msg };
            break;
          case "adslBuyFeshfesheIsLock":
            result.adsl ??= {};
            result.adsl.feshfesheIsLock = { status: enable, message: msg };
            break;
          case "adslBuyErteghaIsLock":
            result.adsl ??= {};
            result.adsl.erteghaIsLock = { status: enable, message: msg };
            break;
          case "adslBuyIpIsLock":
            result.adsl ??= {};
            result.adsl.ipIsLock = { status: enable, message: msg };
            break;
          case "adslBuyFreeNightIsLock":
            result.adsl ??= {};
            result.adsl.freeNightIsLock = { status: enable, message: msg };
            break;

          case "wirelessBuyTrafficIsLock":
            result.wireless ??= {};
            result.wireless.trafficIsLock = { status: enable, message: msg };
            break;
          case "wirelessBuyServiceIsLock":
            result.wireless ??= {};
            result.wireless.serviceisLock = { status: enable, message: msg };
            break;
          case "wirelessBuyFeshfesheIsLock":
            result.wireless ??= {};
            result.wireless.feshfesheIsLock = { status: enable, message: msg };
            break;
          case "wirelessBuyErteghaIsLock":
            result.wireless ??= {};
            result.wireless.erteghaIsLock = { status: enable, message: msg };
            break;
          case "wirelessBuyIpIsLock":
            result.wireless ??= {};
            result.wireless.ipIsLock = { status: enable, message: msg };
            break;
          case "wirelessBuyFreeNightIsLock":
            result.wireless ??= {};
            result.wireless.freeNightIsLock = { status: enable, message: msg };
            break;

          case "clubIsLock":
            result.clubIsLock = { status: enable, message: msg };
            break;
        }
      }

      return { ok: true, data: result };
    } finally {
      connection.release();
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await errorLog({
      message,
      source: "pwaDataBase.getAppStatus.getAppStatus",
      stack: error instanceof Error ? error.stack : undefined,
    });
    return { ok: false, message: "دریافت وضعیت برنامه با شکست مواجه شد." };
  }
}