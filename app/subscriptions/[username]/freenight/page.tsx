import PackagePage, { type PackagePageProps } from "@/components/dashboard/packages/PackagePage";

export default function FreeNightPage(props: PackagePageProps) {
  return <PackagePage {...props} kind="freenight" />;
}
