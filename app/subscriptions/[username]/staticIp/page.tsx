import PackagePage, { type PackagePageProps } from "@/components/dashboard/packages/PackagePage";

export default function StaticIpPage(props: PackagePageProps) {
  return <PackagePage {...props} kind="staticIp" />;
}
