import type { UserUsageReportResponse } from "@/actions/usageReport";
import { reportNumber } from "../reportUtils";

export type ConnectionUsageType = "intranet" | "international";
type ConnectionUsage = Pick<
  UserUsageReportResponse,
  "totalByteIn" | "totalByteOut" | "totlaCreditUsed" | "totlaCreditUserUsed"
>;
export type ConnectionDetail = {
  key: string;
  intranet: ConnectionUsage;
  international: ConnectionUsage;
};
export type Connection = {
  key: string;
  loginTime: string;
  logoutTime: string;
  hour: number;
  minute: number;
  userUsed: number;
  creditUsed: number;
  details: [ConnectionDetail];
};

function usageType(value: string): ConnectionUsageType | null {
  const type = value.trim().toLowerCase().replace(/ي/g, "ی").replace(/[\s_\-\u200c\u200e\u200f]/g, "");
  if (type === "intranet" || type === "اینترانت") return "intranet";
  if (type === "international" || type === "بینالملل" || type === "بینالمللی") return "international";
  return null;
}

function emptyUsage(): ConnectionUsage {
  return { totalByteIn: 0, totalByteOut: 0, totlaCreditUsed: 0, totlaCreditUserUsed: 0 };
}

export function groupConnections(data: UserUsageReportResponse[]): Connection[] {
  const connections = new Map<string, Connection>();
  data.forEach((item) => {
    const category = usageType(item.useType);
    if (!category) return;

    const key = item.logoutTime;
    let connection = connections.get(key);
    if (!connection) {
      connection = {
        key,
        loginTime: item.loginTime,
        logoutTime: item.logoutTime,
        hour: 0,
        minute: 0,
        userUsed: 0,
        creditUsed: 0,
        details: [{ key, intranet: emptyUsage(), international: emptyUsage() }],
      };
      connections.set(key, connection);
    }
    if (item.loginTime.localeCompare(connection.loginTime, "en", { numeric: true }) < 0) {
      connection.loginTime = item.loginTime;
    }
    const hour = reportNumber(item.connectionLongHour);
    const minute = reportNumber(item.connectionLongMinute);
    if (hour * 60 + minute > connection.hour * 60 + connection.minute) {
      connection.hour = hour;
      connection.minute = minute;
    }

    const usage = connection.details[0][category];
    usage.totalByteIn += reportNumber(item.totalByteIn);
    usage.totalByteOut += reportNumber(item.totalByteOut);
    usage.totlaCreditUsed += reportNumber(item.totlaCreditUsed);
    usage.totlaCreditUserUsed += reportNumber(item.totlaCreditUserUsed);
    connection.userUsed += reportNumber(item.totlaCreditUserUsed);
    connection.creditUsed += reportNumber(item.totlaCreditUsed);
  });
  return [...connections.values()].filter(
    (connection) => connection.hour * 60 + connection.minute > 0 && connection.creditUsed > 0,
  );
}
