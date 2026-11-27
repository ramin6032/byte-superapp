export const packageKinds = [
  "traffic",
  "service",
  "freenight",
  "sparkler",
  "bandwidth",
  "staticIp",
] as const;

export type PackageKind = (typeof packageKinds)[number];

export const packageTitles: Record<
  PackageKind,
  { long: string; short: string }
> = {
  traffic: { long: "خرید ترافیک", short: "ترافیک" },
  service: { long: "تمدید سرویس", short: "تمدید" },
  freenight: { long: "رایگان شبانه", short: "رایگان شبانه" },
  sparkler: { long: "خرید فشفشه", short: "فشفشه" },
  bandwidth: { long: "ارتقای پهنای باند", short: "ارتقا" },
  staticIp: { long: "آی پی ثابت", short: "آی پی" },
};

export function getPackageHref(username: string, kind: PackageKind) {
  return `/subscriptions/${encodeURIComponent(username)}/${kind}`;
}
