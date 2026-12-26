"use server";

import { db } from "./db";
import { errorLog } from "../errorLog";
import type { ServerActionResponse } from "../callApi";

export type GetAccountGroupParams = {
  primaryUser: string | null;
};

export type AccountGroupRow = {
  id: number;
  [key: string]: unknown;
};

// واکشی گروه‌های حساب کاربری
export async function getAccountGroup(
  params: GetAccountGroupParams,
): Promise<ServerActionResponse<AccountGroupRow[] | null>> {
  const primaryUser = params.primaryUser ?? null;
  if (!primaryUser) {
    return { ok: false, message: "primaryUser الزامی است" };
  }

  const connection = await db.getConnection();
  try {
    const result = await connection.query(
      "SELECT * FROM `accountgroups` WHERE `primaryUser` = ?",
      [primaryUser],
    );
    const rows = result[0] as unknown as AccountGroupRow[];

    return { ok: true, data: rows ?? null };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await errorLog({
      message,
      source: "pwaDataBase.getAccountGroup.getAccountGroup",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { primaryUser },
    });
    return { ok: false, message: "دریافت گروه‌های حساب با شکست مواجه شد." };
  } finally {
    connection.release();
  }
}