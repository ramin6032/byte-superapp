"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { packageKinds } from "@/components/dashboard/packages/packageRoutes";
import { useUserServicesStore } from "@/stores/useUserServicesStore";
/**
 * نوار ناوبری پایین صفحه خانه.
 *
 * میان‌برهای ناوبری اصلی برنامه را از پیکربندی `NAV_ITEMS` می‌خواند و
 * به‌صورت دکمه‌های شبکه‌ای با آیکون و برچسب نمایش می‌دهد.
 */

import {
  getDashboardNavItems,
  SUPERAPP_NAV_ITEMS,
  type NavItem,
} from "./navItems";

/**
 * رندر کردن نوار ناوبری پایین صفحه خانه.
 *
 * دکمه‌ها را بر اساس `NAV_ITEMS` در یک شبکه پنج ستونی می‌سازد. آیتمی که
 * `isActive: true` داشته باشد با پس‌زمینه آبی و متن سفید به‌عنوان گزینه فعال
 * مشخص می‌شود.
 *
 * @returns عنصر ناوبری شامل دکمه‌های 클럽، پروفایل، خانه، سرویس‌های من و تراکنش‌ها
 */
export function Navbar() {
  const pathname = usePathname();
  const subscriptionPath = pathname.match(/^\/subscriptions\/[^/]+/)?.[0];
  const active = useUserServicesStore((state) => state.activeService);
  const isMobileService = active && subscriptionPath === `/subscriptions/${encodeURIComponent(active.username)}` && active.serviceType.startsWith("wifiMobile");

  if (subscriptionPath)
    return (
      <nav className="w-full shrink-0 px-2 py-1 md:hidden">
        <div className="bg-white text-black/60 rounded-[18px]  flex justify-around">
          {getDashboardNavItems(subscriptionPath, isMobileService ? "traffic" : "service").map((item: NavItem) => (
            <NavButton
              key={item.id}
              item={item}
              isActive={pathname === item.route || (item.id === "operation" && packageKinds.some((kind) => pathname === `${subscriptionPath}/${kind}`))}
            />
          ))}
        </div>
      </nav>
    );

  return (
    <nav className="w-full shrink-0 px-2 py-1">
      <div className="bg-white text-black/60 rounded-[18px]  flex justify-around">
        {SUPERAPP_NAV_ITEMS.map((item: NavItem) => (
          <NavButton
            key={item.id}
            item={item}
            isActive={pathname === item.route}
          />
        ))}
      </div>
    </nav>
  );
}

function NavButton({ item, isActive }: { item: NavItem; isActive: boolean }) {
  const Icon = item.icon;
  const route = item.route;

  return (
    <Link href={route} aria-current={isActive ? "page" : undefined}>
      <button
        type="button"
        className={`w-full flex flex-col items-center justify-center pt-1 gap-1 transition-colors ${
          isActive
            ? "text-[#0C6FFF] font-medium  border-t-2"
            : "text-black/60 hover:text-[#0C6FFF]"
        }`}
      >
        <Icon strokeWidth={1} size={24} />
        <span className="text-[12px] font-normal">{item.label}</span>
        {item.badge && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-medium w-5 h-5 rounded-full flex items-center justify-center">
            {item.badge}
          </span>
        )}
      </button>
    </Link>
  );
}
