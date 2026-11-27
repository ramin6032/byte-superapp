/**
 * صفحه اشتراک‌ها (ADSL).
 *
 * مسیر: `/subscriptions` — کامپوننت سرور که هدر مقدمه و انتخاب‌کننده اشتراک را رندر می‌کند.
 *
 * @returns صفحه اشتراک‌ها
 */
import { getAccessToken } from "@/actions/callApi";
import { Header } from "@/components/Header/Header";
import { Navbar } from "@/components/HomePage/Navbar/Navbar";
import { UserSession } from "@/components/HomePage/UserSession";
import { SubscriptionSelector } from "@/components/subscriptions/SubscriptionSelector";
import { userServicesQueryKey } from "@/hooks/useUserServices";
import { getQueryClient } from "@/lib/get-query-client";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { redirect } from "next/navigation";

/**
 * رندر صفحه اشتراک‌ها.
 *
 * اولین اشتراک هر گروه به‌عنوان گزینه انتخاب‌شده به انتخاب‌کننده داده می‌شود.
 *
 * @returns المان صفحه شامل هدر بازگشت و انتخاب‌کننده اشتراک
 */
export default async function AdslPage() {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  const queryClient = getQueryClient();

  const forceValidation =
    queryClient.getQueryState(userServicesQueryKey)?.status !== "success";
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <UserSession forceValidation={forceValidation}>
        <div className="h-dvh overflow-hidden bg-[#F3F7FE]">
          <div className="mx-auto flex h-full min-h-0 w-full max-w-xl flex-col gap-3 p-1">
            <Header title="اشتراک های من" />

            <main className="mx-auto min-h-0 w-full flex-1 space-y-4 overflow-y-auto overflow-x-hidden p-2">
              <SubscriptionSelector />
            </main>
            {/* Bottom Navigation */}
            <Navbar />
          </div>
        </div>
      </UserSession>
    </HydrationBoundary>
  );
}
