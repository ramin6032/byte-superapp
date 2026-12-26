"use server";

import { db } from "./db";
import { errorLog } from "../errorLog";
import type { ServerActionResponse } from "../callApi";

export type PopupRow = {
  id: number;
  category: string;
  contentType: string;
  link: string | null;
  media_url: string;
};

// واکشی پاپ آپ های فعال از دیتابیس
export async function getPopups(): Promise<
  ServerActionResponse<PopupRow[] | null>
> {
  const connection = await db.getConnection();
  try {
    const result = await connection.execute(
      "SELECT id,category,contentType,link,media_url FROM stories WHERE type = ? and is_active=1 and now() between starts_at and expires_at ORDER BY id DESC",
      ["POPUP"],
    );
    const rows = result[0] as PopupRow[];

    return { ok: true, data: rows };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await errorLog({
      message,
      source: "pwaDataBase.getPopups.getPopups",
      stack: error instanceof Error ? error.stack : undefined,
    });
    return { ok: false, message: "دریافت پاپ-ap ها با شکست مواجه شد." };
  } finally {
    connection.release();
  }
}