import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { UserSession } from "@/components/HomePage/UserSession";
import { redirect } from "next/navigation";
import { getAccessToken } from "@/actions/callApi";
import { getQueryClient } from "@/lib/get-query-client";
import { userServicesQueryKey } from "@/hooks/useUserServices";
import SubscriptionDetail from "@/components/dashboard/SubscriptionDetail/MainSubscriptionDetail";
import { Header } from "@/components/Header/Header";
import SetActiveService from "@/components/dashboard/SetActiveService";
import { Navbar } from "@/components/HomePage/Navbar/Navbar";
import Popup from "@/components/dashboard/popup/popup";

export default async function SubscriptionDetailPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  const queryClient = getQueryClient();
  const { username } = await params;

  const forceValidation =
    queryClient.getQueryState(userServicesQueryKey)?.status !== "success";

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <UserSession forceValidation={forceValidation}>
        <SetActiveService username={username}>
          <div className="h-dvh overflow-hidden bg-[#F3F7FE]">
            <div className="mx-auto flex h-full min-h-0 w-full flex-col gap-3 p-1">
              <Header title={username} />
              <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 overflow-y-auto overflow-x-hidden">
                <SubscriptionDetail />
              </div>
              <Navbar />
            </div>
          </div>

          <Popup />
        </SetActiveService>
      </UserSession>
    </HydrationBoundary>
  );
}
