import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { redirect } from "next/navigation";

import { getAccessToken } from "@/actions/callApi";
import { Header } from "@/components/Header/Header";
import { Navbar } from "@/components/HomePage/Navbar/Navbar";
import { UserSession } from "@/components/HomePage/UserSession";
import SetActiveService from "@/components/dashboard/SetActiveService";
import SubscriptionReports from "@/components/dashboard/reports/SubscriptionReports";
import { userServicesQueryKey } from "@/hooks/useUserServices";
import { getQueryClient } from "@/lib/get-query-client";

export default async function SubscriptionReportsPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  const { username } = await params;
  const queryClient = getQueryClient();
  const forceValidation =
    queryClient.getQueryState(userServicesQueryKey)?.status !== "success";

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <UserSession forceValidation={forceValidation}>
        <SetActiveService username={username}>
          <div className="h-dvh overflow-hidden bg-[#F3F7FE]">
            <div className="mx-auto flex h-full min-h-0 w-full flex-col gap-3 p-1">
              <Header title="گزارش‌های اشتراک" />
              <main className="mx-auto min-h-0 w-full max-w-[1516px] flex-1 overflow-y-auto overflow-x-hidden p-2">
                <SubscriptionReports key={username} username={username} />
              </main>
              <Navbar />
            </div>
          </div>
        </SetActiveService>
      </UserSession>
    </HydrationBoundary>
  );
}
