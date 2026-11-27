import PackagePage, { type PackagePageProps } from "@/components/dashboard/packages/PackagePage";

export default function ServicePage(props: PackagePageProps) {
  return <PackagePage {...props} kind="service" />;
}
