import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { UserSession } from "@/components/HomePage/UserSession";
import { redirect } from "next/navigation";
import { getAccessToken } from "@/actions/callApi";
import { getQueryClient } from "@/lib/get-query-client";
import { userServicesQueryKey } from "@/hooks/useUserServices";
import SubscriptionDetail from "@/components/dashboard/SubscriptionDetail";
import { Header } from "@/components/Header/Header";
import SetActiveService from "@/components/dashboard/SetActiveService";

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
          <Header title={username} />

          <SubscriptionDetail />
        </SetActiveService>
      </UserSession>
    </HydrationBoundary>
  );
}
