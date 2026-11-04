import { cookies } from "next/headers";

const BASE_URL = process.env.CRM_API_URL || "";

const PUBLIC_SIGNAL_TIMEOUT = 15_000;

/**
 * پاسخ استاندارد API سیترا.
 */
export type CrmApiResponse<T = unknown> = {
  result: number;
  message: string;
  response: T;
};

/**
 * پاسخ استاندارد درخواست اعتبارسنجی کد یکبارمصرف.
 */
type validateOtpResponse = CrmApiResponse<{ token: string } | null>;

/**
 * پاسخ استاندارد اکشن های سمت سرور.
 */
export type ServerActionResponse<T = unknown> =
  | {
      ok: true;
      data: T;
    }
  | { ok: false; message: string };

export function errorMessage(statusCode: number): string {
  switch (statusCode) {
    case 400:
      return "درخواست نامعتبر است. لطفاً اطلاعات واردشده را بررسی کنید.";
    case 401:
      return "درخواست شما معتبر نیست.";
    case 403:
      return "شما مجوز دسترسی به این بخش را ندارید.";
    case 404:
      return "اطلاعات یا صفحه موردنظر یافت نشد.";
    case 405:
      return "روش ارسال درخواست مجاز نیست.";
    case 408:
      return "زمان انتظار برای دریافت پاسخ به پایان رسید.";
    case 409:
      return "این درخواست با وضعیت فعلی اطلاعات مغایرت دارد.";
    case 410:
      return "اطلاعات موردنظر دیگر در دسترس نیست.";
    case 413:
      return "حجم اطلاعات ارسالی بیش از حد مجاز است.";
    case 415:
      return "فرمت اطلاعات ارسالی پشتیبانی نمی‌شود.";
    case 422:
      return "اطلاعات ارسال‌شده قابل پردازش نیست.";
    case 429:
      return "تعداد درخواست‌های شما بیش از حد مجاز است. لطفاً کمی بعد تلاش کنید.";
    case 500:
      return "خطایی در سرور رخ داده است. لطفاً بعداً تلاش کنید.";
    case 501:
      return "این قابلیت هنوز در دسترس نیست.";
    case 502:
      return "ارتباط با سرور مقصد با مشکل مواجه شده است.";
    case 503:
      return "سرویس موقتاً در دسترس نیست. لطفاً بعداً تلاش کنید.";
    case 504:
      return "سرور مقصد در زمان مقرر پاسخ نداد.";
    default:
      return "خطای ناشناخته";
  }
}

/**
 * بررسی خطاهای مربوط به ارتباط شبکه
 */
export function isFetchError(error: unknown): boolean {
  return (
    error instanceof TypeError &&
    error.message.toLowerCase().includes("fetch failed")
  );
}

export class CrmApiError extends Error {
  constructor(public readonly status: number) {
    super(errorMessage(status));
    this.name = "CrmApiError";
  }
}

/**
 * Reads the access token in a server-only context.
 */
export async function getAccessToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get("access-token")?.value;
}

/**
 * Optional configuration for CRM API requests.
 */
export type ApiOptions = {
  /** Optional authorization header override. */
  authorization?: string;

  /** Optional cookie header forwarded to the CRM. */
  cookie?: string;

  /** Value sent through the Senddatatype header. Defaults to "nohash". */
  Senddatatype?: string;

  signal?: AbortSignal;

  timeout?: number;
};

/**
 * Sends a request to the CRM API using the stored access token by default.
 *
 * @param operation - CRM operation name.
 * @param payload - Optional operation payload.
 * @param options - Optional request headers and configuration.
 * @returns Parsed CRM response and any Set-Cookie headers.
 */
export async function callCrmApi<T = unknown>(
  operation: string,
  payload?: Record<string, unknown>,
  options?: ApiOptions,
): Promise<CrmApiResponse<T>> {
  return (await callCrmApiWithCookies<T>(operation, payload, options)).data;
}

export async function callCrmApiWithCookies<T = unknown>(
  operation: string,
  payload?: Record<string, unknown>,
  options?: ApiOptions,
  hasRetried = false,
): Promise<{ data: CrmApiResponse<T>; setCookies: string[] }> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access-token")?.value;

  const headers: Record<string, string> = {
    Senddatatype: options?.Senddatatype?.trim() || "nohash",
    "Content-Type": "application/json",
  };

  // Explicit authorization takes precedence over the stored access token.
  if (options?.authorization !== undefined) {
    if (options.authorization) headers.Authorization = options.authorization;
  } else if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  if (options?.cookie) {
    headers.Cookie = options.cookie;
  }

  const body: Record<string, unknown> = { operation };

  if (payload) {
    body.data = payload;
  }

  const timeoutSignal = AbortSignal.timeout(
    options?.timeout ?? PUBLIC_SIGNAL_TIMEOUT,
  );

  const signal = options?.signal
    ? AbortSignal.any([options.signal, timeoutSignal])
    : timeoutSignal;

  const response = await fetch(BASE_URL, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    cache: "no-store",
    signal,
  });

  // On 403, attempt to refresh the access token once and retry the request.
  if (response.status === 403 && !hasRetried && operation !== "refreshToken") {
    const refreshCookie = cookieStore.get("refreshToken")?.value;
    if (accessToken && refreshCookie) {
      try {
        const refreshResponse = await fetch(BASE_URL, {
          method: "POST",
          headers: {
            Senddatatype: "nohash",
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
            Cookie: `refreshToken=${encodeURIComponent(refreshCookie)}`,
          },
          body: JSON.stringify({ operation: "refreshToken" }),
          cache: "no-store",
          signal: options?.signal,
        });

        if (refreshResponse.ok) {
          const refreshData = (await refreshResponse.json()) as CrmApiResponse<{
            token?: string;
          }>;

          if (refreshData.result === 1 && refreshData.response?.token) {
            const newToken = refreshData.response.token;
            cookieStore.set("access-token", newToken, {
              httpOnly: true,
              secure: process.env.NODE_ENV === "production",
              sameSite: "lax",
              path: "/",
            });

            const refreshSetCookies = refreshResponse.headers.getSetCookie();
            if (
              refreshSetCookies.some((cookie) => /^refreshToken=/i.test(cookie))
            ) {
              // Persist rotated refresh token if provided
              const refreshCookieStr = refreshSetCookies.find((cookie) =>
                /^refreshToken=/i.test(cookie),
              );
              if (refreshCookieStr) {
                const segments = refreshCookieStr.split(";");
                const value = segments[0].slice(segments[0].indexOf("=") + 1);
                const isSecure = segments.some(
                  (s) => s.trim().toLowerCase() === "secure",
                );
                const isHttpOnly = segments.some(
                  (s) => s.trim().toLowerCase() === "httponly",
                );
                cookieStore.set("refreshToken", value, {
                  httpOnly: isHttpOnly,
                  secure: isSecure,
                  sameSite: "lax",
                  path: "/",
                });
              }
            }

            // Retry original request with new token
            return callCrmApiWithCookies<T>(
              operation,
              payload,
              {
                ...options,
                authorization: `Bearer ${newToken}`,
              },
              true,
            );
          }
        }
      } catch {
        // Refresh failed; clear session cookies so proxy redirects to login.
        cookieStore.delete("access-token");
        cookieStore.delete("refreshToken");
      }
    }
  }

  if (!response.ok) {
    throw new CrmApiError(response.status);
  }

  return {
    data: (await response.json()) as CrmApiResponse<T>,
    setCookies: response.headers.getSetCookie(),
  };
}

/**
 * Sends a request to the CRM API using the stored access token by default.
 *
 * @param operation - CRM operation name.
 * @param payload - Optional operation payload.
 * @param options - Optional request headers and configuration.
 * @returns Parsed CRM response and any Set-Cookie headers.
 */
export async function callValidateOtpApi(
  operation: string,
  payload?: Record<string, unknown>,
): Promise<{
  data: validateOtpResponse;
  setCookies: string[];
}> {
  // OTP validation must not send a potentially expired access token.
  return callCrmApiWithCookies<{ token: string } | null>(operation, payload, {
    authorization: "",
  });
}

/**
 * Transfers CRM cookies to the browser through Next.js.
 * Call this only from a Server Action or Route Handler.
 */
export async function persistCrmCookies(setCookies: string[]) {
  const cookieStore = await cookies();

  for (const cookieString of setCookies) {
    const firstPart = cookieString.split(";")[0];
    const separatorIndex = firstPart.indexOf("=");

    if (separatorIndex <= 0) continue;

    const name = firstPart.slice(0, separatorIndex).trim();
    const value = firstPart.slice(separatorIndex + 1);

    const parts = cookieString
      .split(";")
      .slice(1)
      .map((part) => part.trim());

    const isSecure = parts.some((part) => part.toLowerCase() === "secure");

    const isHttpOnly = parts.some((part) => part.toLowerCase() === "httponly");

    const sameSitePart = parts.find((part) =>
      part.toLowerCase().startsWith("samesite="),
    );

    const sameSiteValue = sameSitePart?.split("=")[1]?.toLowerCase();

    cookieStore.set(name, value, {
      path: "/",
      httpOnly: isHttpOnly,
      secure: isSecure,
      sameSite:
        sameSiteValue === "strict" ||
        sameSiteValue === "none" ||
        sameSiteValue === "lax"
          ? sameSiteValue
          : "lax",
    });
  }
}
