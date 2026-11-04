import axios from "axios";
import Link from "next/link";

export const A1001 = "hFKuQb3YSvPz7xQ";
export const B1001 = "9m$6Wx2x@s$HFw3fwyTD";
export const publicKey = `-----BEGIN PUBLIC KEY-----
      MIGeMA0GCSqGSIb3DQEBAQUAA4GMADCBiAKBgGmSa0fIp9hBUqHqsUROFXqsGlcD
      o285rcEnmVI+T6QfUtlqJL84H49/1iSoj0fZu++Cl7niLn04zGtyg/RTgUsU/Swd
      6UM8R5q5MGuskmtMesTiE9hi3cpxdkfSDLzrnZ9FAmhQIMTHNwiYpc1txy2XCR0I
      d7e9y9ptCV73LpFZAgMBAAE=
      -----END PUBLIC KEY-----`;

//api url
const sitraApiUrl = process.env.NEXT_PUBLIC_SITRA_API_URL;

//ست کردن کوکی
// axios.defaults.headers.common['Cookie'] = `jwt=${jwt.value}`;

export const sitra = axios.create({
  baseURL: sitraApiUrl,
  headers: {
    // Authorization: `Bearer ${process.env.NEXT_PUBLIC_API_Key}`,
    Senddatatype: "nohash",
  },
});

export const sitraHashed = axios.create({
  baseURL: sitraApiUrl,
});

//عناوین
export const lang = {
  chart: {
    serviceTitle: "سرویس",
    periodCreditTitle: "ترافیک ماهیانه",
    creditTitle: "ترافیک",
    sparklerTitle: "فشفشه",
    periodChargeLeftTitle: "شارژ مجدد",
    hasNotActiveSparkler: "فشفشه فعال ندارد",
  },
  reports: {
    tabLabel: {
      connectionReport: "گزارش اتصال",
      transactionReport: "گزارش تراکنش ها",
      sparklerReport: "گزارش فشفشه ها",
      discountCodeReport: "گزارش کدهای تخفیف",
    },
    emptyMessage: {
      connectionReport:
        "ابتدا بازه زمانی را انتخاب و دکمه نمایش گزارش را بزنید",
      transactionReport: "گزارش تراکنش ها",
      sparklerReport: "گزارش فشفشه ها",
      discountCodeReport: "گزارش کدهای تخفیف",
    },
  },
  serviceReserve: {
    successAlert: `لطفا تا زمان فعالسازی سرویس رزرو منتظر بمانید.                        
    این عملیات ممکن است تا چند دقیقه به طول بیانجامد.                        
    نتیجه فعالسازی از طریق پیامک به اطلاع شما خواهد رسید.`,
    errorAlert: "متاسفانه خطایی رخ داده است، لطفا مجددا تلاش نمائید",
    selectBoxSubtitle:
      "جهت فعالسازی ، سرویس رزرو خود را از کادر بالا انتخاب و دکمه فعالسازی را بزنید",
    remainedServiceAlert:
      "سرویس فعلی شما هنوز به اتمام نرسیده است، در صورت فعالسازی سرویس رزرو، سرویس فعلی و فشفشه فعال (در صورت وجود) از بین خواهد رفت. آیا از فعالسازی سرویس رزرو خود اطمینان دارید؟",
    checkboxLabel: "بله، اطمینان دارم",
    selectBoxPlaceholder: "برای انتخاب سرویس کلیک کنید",
    selectBoxPlaceholderForNoneService: "شما سرویس رزروی ندارید",
  },
  sparklerReserve: {
    successAlert: `لطفا تا زمان فعالسازی فشفشه رزرو منتظر بمانید.                        
    این عملیات ممکن است تا چند دقیقه به طول بیانجامد.                        
    نتیجه فعالسازی از طریق پیامک به اطلاع شما خواهد رسید.`,
    errorAlert: "متاسفانه خطایی رخ داده است، لطفا مجددا تلاش نمائید",
    selectBoxSubtitle:
      "جهت فعالسازی ، فشفشه رزرو خود را از کادر زیر انتخاب و دکمه فعالسازی را بزنید",
    remainedSparklerAlert:
      "شما دارای فشفشه فعال می باشید. با فعالسازی فشفشه رزرو، فشفشه فعال فعلی از بین می رود. آیا از فعالسازی فشفشه رزرو خود اطمینان دارید؟",
    checkboxLabel: "بله، اطمینان دارم",
    serviceExpiredAlert:
      "سرویس شما منقضی شده است. لطفا قبل از فعالسازی اقدام به تمدید سرویس خود نمایید",
    selectBoxPlaceholder: "برای انتخاب فشفشه کلیک کنید",
    selectBoxPlaceholderForNoneSparkler: "شما فشفشه رزروی ندارید",
  },
  discountCode: {
    emptyTitle: "در حال حاضر کد تخفیف ندارید !",
    emptyDescription:
      "شما می توانید با عضویت در باشگاه مشتریان و کسب امتیاز لازم کد تخفیف دریافت کنید",
  },
  api: {
    errorMessage: {
      description: "در اجرای درخواست مشکلی پیش آمده است. لطفا مجددا تلاش کنید.",
    },
    getUserUsageReport: {
      validateWarning: {
        description: "حد مجاز بازه زمانی 3 ماه می باشد",
      },
      emptyFieldWarning: {
        description: "بازه زمانی انتخاب نشده است",
      },
    },
    getUserTransactionReport: {
      validateWarning: {
        description: "حد مجاز بازه زمانی 3 ماه می باشد",
      },
      emptyFieldWarning: {
        description: "بازه زمانی انتخاب نشده است",
      },
    },
  },
  shoppingPage: {
    traffic: {
      alert: {
        desktop: "مبلغ ها بدون احتساب مالیات بر ارزش افزوده می باشد",
        mobile: "ترافیک داخلی برای کلیه پکیج ها نیم بها است",
      },
      unlimitedBandMessage:
        "شما مشترک پهنای باند نامحدود هستید و نیازی به خرید ترافیک ندارید",
      limitationMessage: (limitation) =>
        `شما مجاز به خرید بیش از ${limitation} بار این بسته نمی باشید`,
    },
    staticIp: {
      helpInfoMessage: "برای خرید کلاس IP با واحد فروش تماس بگیرید",
      classIpMessage:
        "شما دارای کلاس آی پی هستید و برای خرید باید با واحد فروش تماس حاصل نمائید",
    },
    service: {
      offerPackagesMessage:
        "سرویس های دارای نشانه پیشنهادی با در نظر گرفتن کیفیت ارتباط، مصرف ترافیک و خرید های شما، [توسط هوش مصنوعی] برای شما پیشنهاد شده است",
    },
    bandwidthUpgrade: {
      maximumSpeed: "شما در حال استفاده از حداکثر سرعت سرویس خود می باشید",
      alertMessage:
        "لطفا قبل از ارتقاء سرعت سرویس خود ، کیفیت خط/لینک خود را از همکاران بخش فنی استعلام بگیرید",
    },
    freeNight: {
      activeMessage: "سرویس شما دارای رایگان شبانه فعال می باشد",
      alertMessage:
        "ساعت رایگان شبانه 2 الی 7 بامداد می باشد. قابل ذکر است سرعت سرویس در ساعات رایگان شبانه کاهش می یابد.",
    },
    noPackageMessage: "اطلاعاتی جهت نمایش وجود ندارد",
    isExpired: "لطفا قبل از هرگونه خریدی، ابتدا سرویس خود را تمدید نمائید",
  },
};

//منوی دسکتاپ
export const DesktopNavItem = (userID, serviceType) => [
  {
    label: (
      <Link href="/" style={{ color: "rgb(255,255,255,.8)" }}>
        صفحه اصلی
      </Link>
    ),
    key: "home",
  },
  // {
  //   label: <span className="Menu-text">خرید آنلاین</span>,
  //   key: "shopping",
  //   children: [
  //     { label: <Link href="/service">تمدید سرویس</Link>, key: "service" },
  //     { label: <Link href="/traffic">ترافیک</Link>, key: "traffic" },
  //     { label: <Link href="/sparkler">فشفشه</Link>, key: "sparkler" },
  //     { label: <Link href="/staticIp">آی پی ثابت</Link>, key: "ip" },
  //     {
  //       label: <Link href="/bandwidthUpgrade">ارتقای سرعت</Link>,
  //       key: "bandWidth",
  //     },
  //     { label: <Link href="/freeNight">رایگان شبانه</Link>, key: "freeNight" },
  //   ],
  // },
  {
    label: <span className="Menu-text">لینک های مفید</span>,
    key: "links",
    children: [
      {
        label: (
          <a
            target="_blank"
            rel="noreferrer"
            href={`https://byteisp.com/register`}
            style={{ textDecoration: "none" }}
          >
            ثبت نام دوستم
          </a>
        ),
        key: "register",
      },
      {
        label: (
          <a
            target="_blank"
            href="https://pishgaman.net/complain-form/"
            style={{ textDecoration: "none" }}
            rel="noreferrer"
          >
            فرآیند رسیدگی به شکایات
          </a>
        ),
        key: "shekayat",
      },
      {
        label: (
          <a
            target="_blank"
            href="https://195.ict.gov.ir/"
            style={{ textDecoration: "none" }}
            rel="noreferrer"
          >
            سامانه سپاس
          </a>
        ),
        key: "sepas",
      },
      {
        label: (
          <a
            target="_blank"
            href="https://persia.pishgaman.net/images/attachments/wirelessContract.pdf"
            style={{ textDecoration: "none" }}
            rel="noreferrer"
          >
            فرم قرارداد (مشترک وایرلس)
          </a>
        ),
        key: "registerForm",
      },
      {
        label: (
          <a
            target="_blank"
            href="https://persia.pishgaman.net/images/attachments/Contract2.pdf"
            style={{ textDecoration: "none" }}
            rel="noreferrer"
          >
            فرم قرارداد (مشترک ADSL)
          </a>
        ),
        key: "innerSite",
      },
    ],
  },
  serviceType !== "wifiMobilePishgaman" && {
    label: (
      <Link href="/club" className="Menu-text">
        باشگاه مشتریان
      </Link>
    ),
    key: "alipay",
  },
];

// رنگ چارت ها
export const ChartColor = {
  "0%": "#ff3400",
  "50%": "#ffef00",
  "100%": "#52c41a",
};

// ترافیک
export const chartCreditColor = {
  "0%": "#bbdefb",
  "100%": "#1677ff",
};
// سرویس
export const chartServiceColor = {
  "0%": "#b2dfdb",
  "100%": "#26a69a",
};
// فشفشه
export const chartSparklerColor = {
  "0%": "#ff9b8a",
  "100%": "#ff0000",
};
//شارژ مجدد
export const chartPeriodChargeColor = {
  "0%": "#ffabbe",
  "100%": "#ff003b",
};
//آلارم
export const chartAlarmColor = "#fd6666";

export const refetchFirstTime = 60000;
export const refetchSecondTime = 100000;
export const refetchThirthTime = 180000;
export const supportUnitKey = 17;
export const supportRequestKey = 10;

export const saleUnitKey = 16;
export const saleRequestKey = 11;

export const circleGagetSize = 80;
export const strokeColor = "#1976D2";
export const trailColor = "rgba(0, 0, 0, 0.2)";
export const strokeWidth = 2;
export const activeStrokeWidth = 5;
export const gap = 0; //steps gap for inactive gaget
export const activeGap = 3; //steps gap for active gaget
export const stepsCount = 10;

export const serviceTypeInfo = {
  wireless: {
    workflowID: { traffic: 141, service: 144 },
    internalTrafficConsumptionFactor: 2,
    operation: { traffic: "wirelessBuyTraffic" },
  },
  adsl: {
    workflowID: { traffic: 109, service: 108 },
    internalTrafficConsumptionFactor: 2,
    operation: { traffic: "adslBuyTraffic" },
  },
  wifiMobile: {
    workflowID: { traffic: 134 },
    internalTrafficConsumptionFactor: 2,
    operation: { traffic: "wifiMobileBuyTraffic" },
  },
};
