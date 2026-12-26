"use server";

import { db } from "./db";
import { errorLog } from "../errorLog";
import type { ServerActionResponse } from "../callApi";

export type StoryRow = {
  id: number;
  category: string;
  contentType: string;
  link: string | null;
  media_url: string;
};

//واکشی استوری ها
export async function getStories(): Promise<
  ServerActionResponse<StoryRow[] | null>
> {
  const connection = await db.getConnection();
  try {
    const result = await connection.execute(
      "SELECT id,category,contentType,link,media_url FROM stories WHERE type = ? and is_active=1 and now() between starts_at and expires_at ORDER BY id DESC",
      ["STORY"],
    );
    const rows = result[0] as StoryRow[];

    return { ok: true, data: rows ?? null };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await errorLog({
      message,
      source: "pwaDataBase.getStories.getStories",
      stack: error instanceof Error ? error.stack : undefined,
    });
    return { ok: false, message: "دریافت استوری‌ها با شکست مواجه شد." };
  } finally {
    connection.release();
  }
}