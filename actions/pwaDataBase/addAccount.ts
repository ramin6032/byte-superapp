"use server";

import { db } from "./db";
import { errorLog } from "../errorLog";
import type { ServerActionResponse } from "../callApi";

export type AddAccountParams = {
  token?: string | null;
  primaryUser: string | null;
  caption?: string | null;
  username: string | null;
};

export type AddAccountResult = {
  status: number;
  message: string;
};

// افزودن حساب کاربری به گروه
export async function addAccount(
  params: AddAccountParams,
): Promise<ServerActionResponse<AddAccountResult>> {
  const {
    token = null,
    primaryUser = null,
    caption = null,
    username = null,
  } = params;

  if (!username || !primaryUser || !token) {
    return { ok: false, message: "پارامترهای ضروری ناقص است" };
  }

  const connection = await db.getConnection();
  try {
    const [rows] = await connection.query(
      "SELECT id FROM `accountgroups` WHERE `username` = ? AND `primaryUser` = ? LIMIT 1",
      [username, primaryUser],
    );

    const existing = rows as unknown as Array<{ id: number }>;
    if (!existing.length) {
      await connection.execute(
        "INSERT INTO `accountgroups` (`username`,`primaryUser`,`token`,`caption`) VALUES (?, ?, ?, ?)",
        [username, primaryUser, token, caption],
      );
      return { ok: true, data: { status: 1, message: "" } };
    }

    return {
      ok: true,
      data: { status: 0, message: "شناسه قبلا وارد شده است" },
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await errorLog({
      message,
      source: "pwaDataBase.addAccount.addAccount",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { username, primaryUser },
    });
    return { ok: false, message: "افزودن حساب با شکست مواجه شد." };
  } finally {
    connection.release();
  }
}