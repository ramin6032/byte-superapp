import PackagePage, { type PackagePageProps } from "@/components/dashboard/packages/PackagePage";

export default function BandwidthPage(props: PackagePageProps) {
  return <PackagePage {...props} kind="bandwidth" />;
}
