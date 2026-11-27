import PackagePage, { type PackagePageProps } from "@/components/dashboard/packages/PackagePage";

export default function SparklerPage(props: PackagePageProps) {
  return <PackagePage {...props} kind="sparkler" />;
}
