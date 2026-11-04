"use server";

import { promises as fs } from "node:fs";
import path from "node:path";
import { callCrmApi, type ServerActionResponse } from "./callApi";

/**
 * پارامترهای ثبت خطا در سمت سرور.
 */
export type ErrorLogPayload = {
  /** پیام خطا */
  message: string;
  /** نام ماژول یا کامپوننتی که خطا در آن رخ داده */
  source?: string;
  /** پشته خطا (stack trace) */
  stack?: string;
  /** اطلاعات اضافی */
  extra?: Record<string, unknown>;
};

/**
 * ساخت محتوای HTML گزارش خطا.
 */
function buildErrorHtml(payload: ErrorLogPayload, timestamp: string): string {
  const escape = (value: unknown) =>
    String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");

  return `<!DOCTYPE html>
<html lang="fa" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>گزارش خطا - ${escape(payload.source ?? "unknown")}</title>
    <style>
      body { font-family: "Vazirmatn", Tahoma, sans-serif; background: #f3f7fe; color: #0a2540; margin: 0; padding: 24px; }
      .card { max-width: 900px; margin: 0 auto; background: #fff; border: 1px solid #dfe6f3; border-radius: 14px; padding: 24px; border-right: 4px solid #d32f2f; }
      h1 { margin: 0 0 12px; color: #d32f2f; font-size: 18px; }
      .meta { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 8px; margin: 12px 0; }
      .meta span { background: #f7f9fd; padding: 8px 12px; border-radius: 8px; font-size: 13px; color: #5b6b8a; }
      pre { background: #0f172a; color: #e2e8f0; padding: 12px; border-radius: 10px; overflow: auto; font-size: 12px; white-space: pre-wrap; word-break: break-word; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>گزارش خطا</h1>
      <div class="meta">
        <span>زمان: ${escape(timestamp)}</span>
        <span>منبع: ${escape(payload.source ?? "-")}</span>
      </div>
      <p><strong>پیام:</strong> ${escape(payload.message)}</p>
      ${payload.stack ? `<h2>Stack Trace</h2><pre>${escape(payload.stack)}</pre>` : ""}
      ${payload.extra ? `<h2>اطلاعات اضافی</h2><pre>${escape(JSON.stringify(payload.extra, null, 2))}</pre>` : ""}
    </div>
  </body>
</html>`;
}

/**
 * استخراج اطلاعات فنی خطا برای ثبت در لاگ
 */
export async function getErrorDetails(error: unknown) {
  if (!(error instanceof Error)) {
    return {
      message: String(error),
      cause: undefined,
      causeCode: undefined,
    };
  }

  const cause = error.cause;

  return {
    message: error.message,
    cause: cause instanceof Error ? cause.message : String(cause ?? ""),
    causeCode:
      typeof cause === "object" && cause !== null && "code" in cause
        ? String(cause.code)
        : undefined,
  };
}

/**
 * ثبت خطای رخ‌داده در سمت سرور برای دسترسی و بررسی بعدی.
 * علاوه بر ارسال به CRM، یک فایل HTML در پوشه temp ایجاد می‌کند
 * تا خطا به صورت قابل خواندن قابل بررسی باشد.
 *
 * @param payload - اطلاعات خطا
 * @returns نتیجه ثبت خطا
 */
export async function errorLog(
  payload: ErrorLogPayload,
): Promise<ServerActionResponse> {
  const timestamp = new Date().toISOString().replaceAll(":", "-");

  // Write an HTML error report file to the temp directory
  try {
    const tempDir = path.join(process.cwd(), "temp");
    await fs.mkdir(tempDir, { recursive: true });
    const fileName = `error-${timestamp}.html`;
    const filePath = path.join(tempDir, fileName);
    await fs.writeFile(filePath, buildErrorHtml(payload, timestamp), "utf8");
  } catch (fileError) {
    console.error("Failed to write error HTML file:", fileError);
  }

  try {
    const api = await callCrmApi("errorLog", {
      message: payload.message,
      source: payload.source ?? "",
      stack: payload.stack ?? "",
      extra: payload.extra ?? {},
    });

    if (api.result === 1) {
      return { ok: true, data: api.response };
    }

    return {
      ok: false,
      message: api.message || "ثبت خطا ناموفق بود.",
    };
  } catch (error) {
    console.error("errorLog failed:", error, payload);
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "خطا در ارتباط با سرور.",
    };
  }
}
