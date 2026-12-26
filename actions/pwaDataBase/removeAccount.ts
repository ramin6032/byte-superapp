"use server";

import { db } from "./db";
import { errorLog } from "../errorLog";
import type { ServerActionResponse } from "../callApi";

export type RemoveAccountParams = {
  id: number | string;
};

export type RemoveAccountResult = {
  status: number;
  message: string;
};

// حذف حساب کاربری از گروه‌ها
export async function removeAccount(
  params: RemoveAccountParams,
): Promise<ServerActionResponse<RemoveAccountResult>> {
  const id = Number(params.id);
  if (!Number.isFinite(id) || id <= 0) {
    return { ok: false, message: "id نامعتبر است" };
  }

  const connection = await db.getConnection();
  try {
    const result = await connection.execute(
      "DELETE FROM `accountgroups` WHERE `id` = ?",
      [id],
    );
    const [rows] = result as unknown as [{ affectedRows: number }];
    if (rows.affectedRows === 0) {
      return { ok: false, message: "حساب کاربری یافت نشد." };
    }

    return { ok: true, data: { status: 1, message: "" } };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await errorLog({
      message,
      source: "pwaDataBase.removeAccount.removeAccount",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { id },
    });
    return { ok: false, message: "حذف حساب کاربری با شکست مواجه شد." };
  } finally {
    connection.release();
  }
}