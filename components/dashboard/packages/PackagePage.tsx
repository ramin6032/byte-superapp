import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { redirect } from "next/navigation";
import { getAccessToken } from "@/actions/callApi";
import { Header } from "@/components/Header/Header";
import { Navbar } from "@/components/HomePage/Navbar/Navbar";
import { UserSession } from "@/components/HomePage/UserSession";
import SetActiveService from "@/components/dashboard/SetActiveService";
import { userServicesQueryKey } from "@/hooks/useUserServices";
import { getQueryClient } from "@/lib/get-query-client";
import Menu from "./menu/menu";
import PackageContent from "./PackageContent";
import { packageTitles, type PackageKind } from "./packageRoutes";

export type PackagePageProps = { params: Promise<{ username: string }> };

export default async function PackagePage({
  params,
  kind,
}: PackagePageProps & { kind: PackageKind }) {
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
            <div className="mx-auto flex h-full min-h-0 w-full max-w-[1516px] flex-col gap-3 p-1">
              <Header title={packageTitles[kind].long} />
              <Menu username={username} activeSegment={kind} />
              <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-2">
                <PackageContent
                  key={`${username}:${kind}`}
                  username={username}
                  kind={kind}
                />
              </main>
              <Navbar />
            </div>
          </div>
        </SetActiveService>
      </UserSession>
    </HydrationBoundary>
  );
}
