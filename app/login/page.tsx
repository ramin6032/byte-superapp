"use client";

/**
 * صفحه ورود کاربر (فقط OTP).
 *
 * مسیر: `/login` — کامپوننت کلاینت با جریان دو مرحله‌ای OTP.
 * شامل اعتبارسنجی موبایل، مدیریت آفلاین/آنلاین و فرم‌های Ant Design.
 *
 * @returns فرم ورود با رمز یکبار مصرف
 */
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Button, Form, Input, Space, Typography } from "antd";
import type { OTPRef } from "antd/es/input/OTP";
import type { Rule } from "antd/es/form";
import { Phone, Send, WifiOff } from "lucide-react";
import { useCreateOTP } from "@/hooks/useCreateOTP";
import { useValidateOTP } from "@/hooks/useValidateOTP";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useUserServicesStore } from "@/stores/useUserServicesStore";
import { userServicesQueryKey } from "@/hooks/useUserServices";

/**
 * مرحله فعلی در جریان OTP.
 * @type {"mobile" | "code" | "success"}
 */
type OtpStep = "mobile" | "code" | "success";

/**
 * مقادیر فرم وارد کردن موبایل برای OTP.
 */
type MobileFormValues = {
  /** شماره موبایل ۱۱ رقمی با پیشوند ۰۹ */
  mobile: string;
};

/**
 * مقادیر فرم تایید کد OTP.
 */
type CodeFormValues = {
  /** کد ۵ رقمی دریافت‌شده */
  code: string;
};

/**
 * الگو برای اعتبارسنجی شماره موبایل ایران (۰۹XXXXXXXXX).
 * @type {RegExp}
 */
const MOBILE_PATTERN = /^09\d{9}$/;

/**
 * طول کد OTP (تعداد ارقام).
 * @type {number}
 */
const OTP_LENGTH = 5;

/**
 * تبدیل ارقام انگلیسی/عربی به ارقام فارسی.
 *
 * @param value - مقدار عددی یا رشته‌ای
 * @returns رشته با ارقام فارسی
 */
const toPersianDigits = (value: string | number) =>
  String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);

/**
 * کلاس‌های اشتراکی کارت فرم (سایه، گردی، پس‌زمینه).
 * @type {string}
 */
const cardCls =
  "w-full bg-white rounded-[18px] shadow-[0px_4px_12px_0px_rgba(175,186,205,0.37)]";

/**
 * پراپ‌های مشترک آیکون‌های Lucide در ورودی‌ها.
 * @type {{ strokeWidth: 1; size: 18 }}
 */
const iconProps = { strokeWidth: 1, size: 18 } as const;

/**
 * پراپ‌های مشترک کنترل‌های Input/Form.Item.
 * @type {{ variant: "outlined"; size: "large"; className: "text-[13px]" }}
 */
const inputSharedProps = {
  variant: "outlined" as const,
  size: "large" as const,
  className: "text-[13px]",
};

/**
 * رندر صفحه ورود OTP.
 *
 * جریان دو مرحله‌ای: دریافت موبایل -> ارسال کد -> وارد کردن کد -> ورود.
 * در صورت قطع اینترنت، هشدار آفلاین نشان می‌دهد. پس از تایید موفق OTP،
 * به `/homePage` هدایت می‌شود.
 *
 * @returns المان فرم ورود OTP
 */
export default function LoginPage() {
  const [isOnline, setIsOnline] = useState(true);
  const [otpStep, setOtpStep] = useState<OtpStep>("mobile");
  const otpInputRef = useRef<OTPRef | null>(null);
  const [otpMobile, setOtpMobile] = useState("");
  const [codeForm] = Form.useForm<CodeFormValues>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearUserServices = useUserServicesStore(
    (state) => state.clearUserServices,
  );

  useEffect(() => {
    queryClient.removeQueries({ queryKey: userServicesQueryKey });
    clearUserServices();
  }, [queryClient, clearUserServices]);

  const {
    sendOTP,
    isPending: isSendingOtp,
    error: otpError,
    reset: resetOTP,
  } = useCreateOTP();

  const {
    verifyOTP,
    isPending: isVerifyingOtp,
    error: verifyError,
    reset: resetVerify,
  } = useValidateOTP();

  useEffect(() => {
    const update = () => setIsOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  // وقتی مرحله وارد کردن کد نمایش داده می‌شود، فوکوس روی فیلد OTP قرار می‌گیرد
  useEffect(() => {
    if (otpStep === "code") {
      otpInputRef.current?.focus();
    }
  }, [otpStep]);

  // WebOTP: خودکار تشخیص پیامک و پر کردن کد
  useEffect(() => {
    if (otpStep !== "code") return;
    if (typeof window === "undefined" || !("OTPCredential" in window)) return;

    const controller = new AbortController();
    navigator.credentials
      .get({
        otp: { transport: ["sms"] },
        signal: controller.signal,
      } as CredentialRequestOptions)
      .then((credential) => {
        const code = (credential as { code?: string } | null)?.code;
        if (!code) return;
        const digits = code.replace(/\D/g, "").slice(0, OTP_LENGTH);
        if (digits.length === OTP_LENGTH) {
          codeForm.setFieldsValue({ code: digits });
          codeForm.submit();
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, [otpStep, codeForm]);

  const handleSendCode = useCallback(
    async (values: MobileFormValues) => {
      const result = await sendOTP(values.mobile);
      if (result?.ok) {
        setOtpMobile(values.mobile);
        setOtpStep("code");
      }
    },
    [sendOTP],
  );

  const handleVerifyCode = useCallback(
    async (values: CodeFormValues) => {
      const result = await verifyOTP({
        cellPhone: otpMobile,
        secret: values.code,
      });
      if (result?.ok) {
        router.replace("/homePage");
      }
    },
    [otpMobile, verifyOTP, router],
  );

  const handleResendCode = useCallback(async () => {
    await sendOTP(otpMobile);
  }, [otpMobile, sendOTP]);

  const handleChangeMobile = useCallback(() => {
    setOtpStep("mobile");
    resetOTP();
    resetVerify();
  }, [resetOTP, resetVerify]);

  return (
    <div className="min-h-dvh h-dvh bg-[#F3F7FE] ">
      <div className="w-full max-w-xl h-full flex flex-col gap-3 justify-between mx-auto p-1">
        <div className="flex min-h-dvh flex-col">
          <div className="flex flex-1 flex-col px-4  justify-center">
            {/* error messages */}
            <div className="mb-3">
              {!isOnline && (
                <Alert
                  type="warning"
                  showIcon
                  icon={<WifiOff size={18} strokeWidth={1} />}
                  title="ارتباط شبکه برقرار نیست."
                  description="اتصال اینترنت خود را بررسی کنید و دوباره تلاش کنید."
                />
              )}

              {otpError && (
                <Alert
                  type="error"
                  showIcon
                  title={otpError.message || "متاسفانه خطایی رخ داده است"}
                />
              )}

              {verifyError && (
                <Alert type="error" showIcon title={verifyError.message} />
              )}
            </div>

            <div className={`${cardCls} p-6`}>
              <div className="flex justify-center pt-8 mb-6">
                <Image
                  src="/logos/blue-logo.svg"
                  alt="بایت"
                  width={120}
                  height={80}
                  loading="eager"
                />
              </div>
              <Image
                src="/images/login-illustration.jpg"
                alt="لاگین"
                width={280}
                height={180}
                className="mx-auto mb-6 rounded-[12px]"
                loading="eager"
              />

              {otpStep === "mobile" ? (
                <Form<MobileFormValues>
                  key="otp-mobile"
                  layout="vertical"
                  requiredMark={false}
                  size="medium"
                  preserve={false}
                  initialValues={otpMobile ? { mobile: otpMobile } : undefined}
                  disabled={!isOnline}
                  onFinish={handleSendCode}
                >
                  <Typography.Paragraph className="!mb-4 !text-[13px] !text-[#52759F] text-center">
                    شماره همراه خود را وارد کنید.
                  </Typography.Paragraph>
                  <Form.Item
                    name="mobile"
                    className="!mb-4"
                    rules={[
                      { required: true, message: "شماره موبایل را وارد کنید." },
                      {
                        pattern: MOBILE_PATTERN,
                        message: "شماره موبایل معتبر نیست.",
                      },
                    ]}
                  >
                    <Input
                      {...inputSharedProps}
                      prefix={
                        <Phone className="text-[#52759F]" {...iconProps} />
                      }
                      placeholder="شماره موبایل (******0913)"
                      inputMode="numeric"
                      maxLength={11}
                      autoComplete="tel"
                    />
                  </Form.Item>

                  <Button
                    type="primary"
                    htmlType="submit"
                    block
                    size="large"
                    shape="round"
                    loading={isSendingOtp}
                    icon={<Send {...iconProps} />}
                    className="mt-2"
                  >
                    ارسال کد
                  </Button>
                </Form>
              ) : (
                <Form<CodeFormValues>
                  key="otp-code"
                  form={codeForm}
                  layout="vertical"
                  requiredMark={false}
                  size="medium"
                  preserve={false}
                  disabled={!isOnline}
                  onFinish={handleVerifyCode}
                >
                  <Typography.Paragraph className="!mb-4 !text-[13px] !text-[#52759F] text-center">
                    کد ۵ رقمی ارسال شده به شماره {toPersianDigits(otpMobile)} را
                    وارد کنید.
                  </Typography.Paragraph>

                  <Form.Item
                    name="code"
                    className="!mb-4 flex justify-center"
                    rules={[
                      {
                        required: true,
                        message: "کد یکبار مصرف را وارد کنید.",
                      },
                      {
                        len: OTP_LENGTH,
                        message: `کد وارد کنید باید ${toPersianDigits(OTP_LENGTH)} رقم باشد.`,
                      },
                    ]}
                  >
                    <Input.OTP
                      ref={otpInputRef}
                      length={OTP_LENGTH}
                      size="large"
                      className="w-full text-[13px]"
                      style={{ direction: "ltr" }}
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      onChange={(value) => {
                        if (value.length === OTP_LENGTH) {
                          queueMicrotask(() => codeForm.submit());
                        }
                      }}
                    />
                  </Form.Item>

                  <Space orientation="vertical" size={12} className="w-full">
                    <Button
                      type="primary"
                      htmlType="submit"
                      size="large"
                      block
                      shape="round"
                      loading={isVerifyingOtp}
                      icon={<Send {...iconProps} />}
                    >
                      ورود
                    </Button>

                    <div className="flex items-center justify-between text-[12px]">
                      <Button
                        type="link"
                        size="small"
                        className="!px-0 !text-[12px]"
                        loading={isSendingOtp}
                        onClick={handleResendCode}
                      >
                        ارسال مجدد
                      </Button>
                      <Button
                        type="link"
                        size="small"
                        className="!px-0 !text-[12px]"
                        onClick={handleChangeMobile}
                      >
                        ویرایش شماره موبایل
                      </Button>
                    </div>
                  </Space>
                </Form>
              )}
            </div>

            {/* <div className="mt-auto pt-4 text-center text-[12px] text-[#52759F]">
              <span>حساب ندارید؟ </span>
              <Button type="link" size="small" className="!px-0 !text-[12px]">
                ثبت نام کنید
              </Button>
            </div> */}
          </div>
        </div>
      </div>
    </div>
  );
}
