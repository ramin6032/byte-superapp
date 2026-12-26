"use server";

import { headers } from "next/headers";
import { db as pool } from "./db";
import { errorLog } from "../errorLog";
import type { ServerActionResponse } from "../callApi";

type DeviceStats = {
  Chrome: number;
  Firefox: number;
  Safari: number;
  Opera: number;
  Edge: number;
  Other: number;
};

type SetUserInformationData = {
  intUserID: number | string;
  netAccUsername: string;
  browserName: string;
  browserVersion: string;
  osName: string;
  deviceType: string;
  memberCell: string;
  userNameFamily: string;
  displayMode: string;
};

//ثبت اطلاعات ورود کاربر
export async function setUserInformation(
  data: SetUserInformationData,
): Promise<ServerActionResponse<number>> {
  const today = new Date().toISOString().slice(0, 10);
  const {
    intUserID,
    netAccUsername: username,
    browserName: browser,
    browserVersion,
    osName,
    deviceType,
    memberCell: mobile,
    userNameFamily: name,
    displayMode,
  } = data;

  if (!intUserID) {
    return { ok: false, message: "شناسه کاربر الزامی است" };
  }

  const remoteIp = await getClientIp();
  if (remoteIp === "::1") {
    return { ok: true, data: 1 };
  }

  const db = await pool.getConnection();

  try {
    let addDesktop = 0;
    let addMobile = 0;
    let addTablet = 0;
    let standaloneMode = 0;
    let browserMode = 0;

    if (deviceType === "browser") addDesktop++;
    if (deviceType === "mobile") addMobile++;
    if (deviceType === "tablet") addTablet++;

    if (displayMode === "standalone") standaloneMode++;
    if (displayMode === "browser") browserMode++;

    const [userRows] = await db.query(
      "SELECT userID, forceLogoute, lastVisit, desktopFlag, mobileFlag, tabletFlag, mobileDevice, tabletDevice, desktopDevice FROM userInformation WHERE userID = ?",
      [intUserID],
    );

    const users = userRows as unknown as Array<{
      userID: number;
      forceLogoute: number | string;
      lastVisit: Date | string | null;
      desktopFlag: number | string;
      mobileFlag: number | string;
      tabletFlag: number | string;
      mobileDevice: string | null;
      tabletDevice: string | null;
      desktopDevice: string | null;
    }>;

    if (users.length) {
      const userInfo = users[0];
      const forceLogoute = Number(userInfo.forceLogoute) || 0;
      const shouldForceLogout = forceLogoute === 1;

      let lastVisitDateStr: string | null = null;
      if (userInfo.lastVisit) {
        const lv = new Date(userInfo.lastVisit);
        if (!isNaN(lv.getTime())) {
          lastVisitDateStr = lv.toISOString().slice(0, 10);
        }
      }

      const mobileDevice = parseDeviceStats(userInfo.mobileDevice);
      const tabletDevice = parseDeviceStats(userInfo.tabletDevice);
      const desktopDevice = parseDeviceStats(userInfo.desktopDevice);

      if (addMobile) {
        if (browser === "Chrome") mobileDevice.Chrome++;
        if (browser === "Firefox") mobileDevice.Firefox++;
        if (browser === "Mobile Safari") mobileDevice.Safari++;
      }

      if (addTablet) {
        if (browser === "Chrome") tabletDevice.Chrome++;
        if (browser === "Firefox") tabletDevice.Firefox++;
        if (browser === "Mobile Safari") tabletDevice.Safari++;
      }

      if (addDesktop) {
        switch (browser) {
          case "Chrome":
            desktopDevice.Chrome++;
            break;
          case "Firefox":
            desktopDevice.Firefox++;
            break;
          case "Safari":
            desktopDevice.Safari++;
            break;
          case "Opera":
            desktopDevice.Opera++;
            break;
          case "Edge":
            desktopDevice.Edge++;
            break;
          default:
            desktopDevice.Other++;
            break;
        }
      }

      const [visitedRows] = await db.query(
        "SELECT ID, date FROM visited WHERE date = ?",
        [today],
      );

      const visits = visitedRows as unknown as Array<{ ID: number; date: string }>;

      if (visits.length) {
        const visitedID = visits[0].ID;

        if (lastVisitDateStr === today) {
          if (addMobile) {
            if (Number(userInfo.mobileFlag) === 0) {
              await db.execute(
                "UPDATE visited SET `visit` = `visit` + 1, `mobile` = `mobile` + 1 WHERE ID = ?",
                [visitedID],
              );
            } else {
              await db.execute(
                "UPDATE visited SET `visit` = `visit` + 1 WHERE ID = ?",
                [visitedID],
              );
            }
          }

          if (addDesktop) {
            if (Number(userInfo.desktopFlag) === 0) {
              await db.execute(
                "UPDATE visited SET `visit` = `visit` + 1, `desktop` = `desktop` + 1 WHERE ID = ?",
                [visitedID],
              );
            } else {
              await db.execute(
                "UPDATE visited SET `visit` = `visit` + 1 WHERE ID = ?",
                [visitedID],
              );
            }
          }

          if (addTablet) {
            if (Number(userInfo.tabletFlag) === 0) {
              await db.execute(
                "UPDATE visited SET `visit` = `visit` + 1, `tablet` = `tablet` + 1 WHERE ID = ?",
                [visitedID],
              );
            } else {
              await db.execute(
                "UPDATE visited SET `visit` = `visit` + 1 WHERE ID = ?",
                [visitedID],
              );
            }
          }

          let fieldName: string;
          if (addMobile) fieldName = "mobileFlag";
          else if (addDesktop) fieldName = "desktopFlag";
          else fieldName = "tabletFlag";

          const query1 = `
            UPDATE userInformation SET
              osName         = ?,
              deviceType     = ?,
              browser        = ?,
              username       = ?,
              name           = ?,
              mobile         = ?,
              lastVisit      = NOW(),
              remoteIP       = ?,
              browserVersion = ?,
              forceLogoute   = 0,
              ${fieldName}   = 1,
              mobileDevice   = ?,
              tabletDevice   = ?,
              desktopDevice  = ?,
              totalVisited   = totalVisited + 1,
              standaloneMode = standaloneMode + ?,
              browserMode    = browserMode + ?
            WHERE userID = ?
          `;

          await db.execute(query1, [
            osName,
            deviceType,
            browser,
            username,
            name,
            mobile,
            remoteIp,
            browserVersion,
            JSON.stringify(mobileDevice),
            JSON.stringify(tabletDevice),
            JSON.stringify(desktopDevice),
            standaloneMode,
            browserMode,
            intUserID,
          ]);
        } else {
          if (addMobile) {
            await db.execute(
              "UPDATE visited SET `mobile` = `mobile` + 1, `visit` = `visit` + 1 WHERE ID = ?",
              [visitedID],
            );
          } else if (addDesktop) {
            await db.execute(
              "UPDATE visited SET `desktop` = `desktop` + 1, `visit` = `visit` + 1 WHERE ID = ?",
              [visitedID],
            );
          } else {
            await db.execute(
              "UPDATE visited SET `tablet` = `tablet` + 1, `visit` = `visit` + 1 WHERE ID = ?",
              [visitedID],
            );
          }

          let mobileFieldValue = 0;
          let tabletFieldValue = 0;
          let desktopFieldValue = 0;

          if (addMobile) {
            mobileFieldValue = 1;
          } else if (addDesktop) {
            desktopFieldValue = 1;
          } else {
            tabletFieldValue = 1;
          }

          const query = `
            UPDATE userInformation SET
              osName         = ?,
              deviceType     = ?,
              browser        = ?,
              username       = ?,
              name           = ?,
              mobile         = ?,
              lastVisit      = NOW(),
              remoteIP       = ?,
              browserVersion = ?,
              forceLogoute   = 0,
              mobileFlag     = ?,
              tabletFlag     = ?,
              desktopFlag    = ?,
              mobileDevice   = ?,
              tabletDevice   = ?,
              desktopDevice  = ?,
              totalVisited   = totalVisited + 1,
              standaloneMode = standaloneMode + ?,
              browserMode    = browserMode + ?
            WHERE userID = ?
          `;

          await db.execute(query, [
            osName,
            deviceType,
            browser,
            username,
            name,
            mobile,
            remoteIp,
            browserVersion,
            mobileFieldValue,
            tabletFieldValue,
            desktopFieldValue,
            JSON.stringify(mobileDevice),
            JSON.stringify(tabletDevice),
            JSON.stringify(desktopDevice),
            standaloneMode,
            browserMode,
            intUserID,
          ]);
        }
      } else {
        if (addMobile) {
          await db.execute(
            "INSERT INTO visited (date, mobile, visit) VALUES (NOW(), 1, 1)",
          );
        } else if (addDesktop) {
          await db.execute(
            "INSERT INTO visited (date, desktop, visit) VALUES (NOW(), 1, 1)",
          );
        } else {
          await db.execute(
            "INSERT INTO visited (date, tablet, visit) VALUES (NOW(), 1, 1)",
          );
        }

        let mobileFlag = 0;
        let tabletFlag = 0;
        let desktopFlag = 0;

        if (addMobile) mobileFlag = 1;
        else if (addDesktop) desktopFlag = 1;
        else tabletFlag = 1;

        const insertQuery = `
          INSERT INTO userInformation (
            userID,
            osName,
            deviceType,
            browser,
            username,
            name,
            mobile,
            firstVisit,
            lastVisit,
            remoteIP,
            browserVersion,
            mobileFlag,
            tabletFlag,
            desktopFlag
          ) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), ?, ?, ?, ?, ?)
        `;

        await db.execute(insertQuery, [
          intUserID,
          osName,
          deviceType,
          browser,
          username,
          name,
          mobile,
          remoteIp,
          browserVersion,
          mobileFlag,
          tabletFlag,
          desktopFlag,
        ]);
      }

      return { ok: true, data: shouldForceLogout ? 0 : 1 };
    } else {
      const [visitedRows] = await db.query(
        "SELECT ID, date FROM visited WHERE date = ?",
        [today],
      );

      const visits = visitedRows as unknown as Array<{ ID: number; date: string }>;

      if (visits.length) {
        const visitedID = visits[0].ID;

        if (addMobile) {
          await db.execute(
            "UPDATE visited SET `mobile` = `mobile` + 1, `visit` = `visit` + 1 WHERE ID = ?",
            [visitedID],
          );
        } else if (addDesktop) {
          await db.execute(
            "UPDATE visited SET `desktop` = `desktop` + 1, `visit` = `visit` + 1 WHERE ID = ?",
            [visitedID],
          );
        } else {
          await db.execute(
            "UPDATE visited SET `tablet` = `tablet` + 1, `visit` = `visit` + 1 WHERE ID = ?",
            [visitedID],
          );
        }
      } else {
        if (addMobile) {
          await db.execute(
            "INSERT INTO visited (date, mobile, visit) VALUES (NOW(), 1, 1)",
          );
        } else if (addDesktop) {
          await db.execute(
            "INSERT INTO visited (date, desktop, visit) VALUES (NOW(), 1, 1)",
          );
        } else {
          await db.execute(
            "INSERT INTO visited (date, tablet, visit) VALUES (NOW(), 1, 1)",
          );
        }
      }

      let mobileFlag = 0;
      let tabletFlag = 0;
      let desktopFlag = 0;

      if (addMobile) mobileFlag = 1;
      else if (addDesktop) desktopFlag = 1;
      else tabletFlag = 1;

      const insertQuery = `
        INSERT INTO userInformation (
          userID,
          osName,
          deviceType,
          browser,
          username,
          name,
          mobile,
          firstVisit,
          lastVisit,
          remoteIP,
          browserVersion,
          mobileFlag,
          tabletFlag,
          desktopFlag
        ) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), ?, ?, ?, ?, ?)
      `;

      await db.execute(insertQuery, [
        intUserID,
        osName,
        deviceType,
        browser,
        username,
        name,
        mobile,
        remoteIp,
        browserVersion,
        mobileFlag,
        tabletFlag,
        desktopFlag,
      ]);

      return { ok: true, data: 1 };
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await errorLog({
      message,
      source: "pwaDataBase.setUserInformation.setUserInformation",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { intUserID },
    });
    return { ok: false, message: "ثبت اطلاعات کاربر با شکست مواجه شد." };
  } finally {
    db.release();
  }
}

function defaultDeviceStats(): DeviceStats {
  return {
    Chrome: 0,
    Firefox: 0,
    Safari: 0,
    Opera: 0,
    Edge: 0,
    Other: 0,
  };
}

function parseDeviceStats(json: string | null): DeviceStats {
  if (!json) return defaultDeviceStats();
  try {
    const obj = typeof json === "string" ? JSON.parse(json) : json;
    const base = defaultDeviceStats();
    return {
      Chrome: obj.Chrome ?? base.Chrome,
      Firefox: obj.Firefox ?? base.Firefox,
      Safari: obj.Safari ?? base.Safari,
      Opera: obj.Opera ?? base.Opera,
      Edge: obj.Edge ?? base.Edge,
      Other: obj.Other ?? base.Other,
    };
  } catch {
    return defaultDeviceStats();
  }
}

async function getClientIp(): Promise<string> {
  const headersList = await headers();
  const xfwd = headersList.get("x-forwarded-for");
  if (xfwd) return xfwd.split(",")[0].trim();
  const realIp = headersList.get("x-real-ip");
  return realIp ?? "0.0.0.0";
}