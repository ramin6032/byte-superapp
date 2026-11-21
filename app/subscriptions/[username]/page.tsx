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
          <div className="min-h-dvh h-dvh bg-[#F3F7FE] ">
            <div className="w-full h-full flex flex-col gap-3 justify-between mx-auto p-1">
              <Header title={username} />

              <SubscriptionDetail />
              <Navbar />
            </div>
          </div>
        </SetActiveService>
      </UserSession>
    </HydrationBoundary>
  );
}