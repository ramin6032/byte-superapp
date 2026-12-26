"use server";

import { cookies } from "next/headers";
import {
  callValidateOtpApi,
  isFetchError,
  type ServerActionResponse,
} from "./callApi";
import { errorLog } from "./errorLog";
import { persistRefreshToken } from "./refreshTokenCookie";

export async function validateOTP({
  cellPhone,
  secret,
}: {
  cellPhone: string;
  secret: string;
}): Promise<ServerActionResponse<{ token: string } | null>> {
  try {
    const { data: api, setCookies } = await callValidateOtpApi("validateOTP", {
      cellPhone,
      secret,
    });

    if (api.result !== 1) {
      return {
        ok: false,
        message: api.message || "کد یکبار مصرف معتبر نیست.",
      };
    }

    const token = api.response?.token;

    if (!token) {
      return {
        ok: false,
        message: "توکن احراز هویت از سرور دریافت نشد.",
      };
    }

    const cookieStore = await cookies();

    cookieStore.set("access-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    await persistRefreshToken(setCookies);

    return {
      ok: true,
      data: api.response,
    };
  } catch (error) {
    await errorLog({
      message: error instanceof Error ? error.message : String(error),
      source: "validateOtpAction.validateOTP",
      stack: error instanceof Error ? error.stack : undefined,
      extra: { cellPhone, secret },
    });

    if (isFetchError(error))
      throw new Error(
        "ارتباط با سرور پشتیبان برقرار نشد. لطفاً مجدداً تلاش کنید.",
      );

    throw new Error("اعتبار سنجی کد یکبار مصرف با شکست مواجه شد.");
  }
}