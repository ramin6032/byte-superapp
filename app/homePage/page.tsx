/**
 * صفحه خانه.
 *
 * مسیر: `/homePage` — کامپوننت سرور که هدر، بنر، هشدارها، مکالمات، فهرست خدمات و نوار ناوبری پایین را کنار هم می‌چیند.
 *
 * @returns صفحه کامل خانه
 */
import { Alerts } from "@/components/HomePage/Alerts/Alerts";
import { Banner } from "@/components/HomePage/Banner/Banner";
import { Header } from "@/components/HomePage/Header/Header";
import { Mokhaberat } from "@/components/HomePage/Mokhaberat/Mokhaberat";
import { Services } from "@/components/HomePage/Services/Services";
import { UserSession } from "@/components/HomePage/UserSession";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { redirect } from "next/navigation";
import { getAccessToken } from "@/actions/callApi";
import { getQueryClient } from "@/lib/get-query-client";
import { userServicesQueryKey } from "@/hooks/useUserServices";
import { Navbar } from "@/components/HomePage/Navbar/Navbar";

/**
 * رندر صفحه خانه.
 *
 * @returns ساختار کامل شامل هدر، محتوای اصلی و ناوبری پایین
 */
export default async function Home() {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  const queryClient = getQueryClient();

  const forceValidation =
    queryClient.getQueryState(userServicesQueryKey)?.status !== "success";

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <UserSession forceValidation={forceValidation}>
        <div className="min-h-dvh h-dvh bg-[#F3F7FE] ">
          <div className="w-full max-w-xl h-full flex flex-col gap-3 justify-between mx-auto p-1">
            {/* Header */}
            <Header />
            <main className="w-full flex-1 mx-auto  p-2 space-y-4 overflow-y-auto overflow-x-hidden">
              {/* Banner */}
              <Banner />

              {/* Alerts Section */}
              <Alerts />

              {/* Mokhaberat Section */}
              <Mokhaberat />

              {/* Services Section */}
              <Services />
            </main>
            {/* Bottom Navigation */}
            <Navbar />
          </div>
        </div>
      </UserSession>
    </HydrationBoundary>
  );
}
