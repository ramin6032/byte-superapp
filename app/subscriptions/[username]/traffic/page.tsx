import PackagePage, { type PackagePageProps } from "@/components/dashboard/packages/PackagePage";

export default function TrafficPage(props: PackagePageProps) {
  return <PackagePage {...props} kind="traffic" />;
}
