import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import test from "node:test";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

function loadModule(file, mocks = {}) {
  const source = fs.readFileSync(path.join(root, file), "utf8");
  const compiled = ts.transpileModule(source, {
    fileName: file,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;
  const loaded = { exports: {} };
  new Function("require", "module", "exports", compiled)(
    (name) => name in mocks ? mocks[name] : require(name),
    loaded,
    loaded.exports,
  );
  return loaded.exports;
}

const routes = loadModule("components/dashboard/packages/packageRoutes.ts");
const utils = loadModule("components/dashboard/packages/packageUtils.ts");
const paymentTypes = loadModule("components/dashboard/packages/paymentModal/paymentTypes.ts", { "../packageUtils": utils });
const paymentUtils = loadModule("components/dashboard/packages/paymentModal/paymentUtils.ts");

test("the desktop shortcut menu keeps the username in all six links", () => {
  const { default: Menu } = loadModule("components/dashboard/packages/menu/menu.tsx", {
    "next/link": { __esModule: true, default: "a" },
    "../packageRoutes": routes,
  });
  const links = Menu({ username: "member a/b", activeSegment: "sparkler" })
    .props.children.props.children;
  assert.deepEqual(links.map((link) => link.props.href), [
    "/subscriptions/member%20a%2Fb/traffic",
    "/subscriptions/member%20a%2Fb/service",
    "/subscriptions/member%20a%2Fb/freenight",
    "/subscriptions/member%20a%2Fb/sparkler",
    "/subscriptions/member%20a%2Fb/bandwidth",
    "/subscriptions/member%20a%2Fb/staticIp",
  ]);
  assert.deepEqual(links.filter((link) => link.props["aria-current"] === "page").map((link) => link.props.href), [
    "/subscriptions/member%20a%2Fb/sparkler",
  ]);
});

test("package pages select the operations shortcut and keep the reports link", () => {
  let pathname;
  let activeService = null;
  const items = loadModule("components/HomePage/Navbar/navItems.ts");
  const { Navbar } = loadModule("components/HomePage/Navbar/Navbar.tsx", {
    "next/navigation": { usePathname: () => pathname },
    "next/link": { __esModule: true, default: "a" },
    "./navItems": items,
    "@/components/dashboard/packages/packageRoutes": routes,
    "@/stores/useUserServicesStore": { useUserServicesStore: (selector) => selector({ activeService }) },
  });
  for (const kind of routes.packageKinds) {
    pathname = "/subscriptions/member-a/" + kind;
    const links = Navbar().props.children.props.children.map((element) => element.props);
    assert.deepEqual(links.filter((link) => link.isActive).map((link) => link.item.id), ["operation"]);
    assert.equal(links.find((link) => link.item.id === "report").item.route, "/subscriptions/member-a/reports");
    assert.equal(links.find((link) => link.item.id === "home").item.route, "/subscriptions/member-a");
  }
  activeService = { username: "member-a", serviceType: "wifiMobilePishgaman" };
  pathname = "/subscriptions/member-a";
  const mobileLinks = Navbar().props.children.props.children.map((element) => element.props);
  assert.equal(mobileLinks.find((link) => link.item.id === "operation").item.route, "/subscriptions/member-a/traffic");
});

test("prices and quantities retain the API's different units", () => {
  assert.equal(utils.packagePrice("12,500"), "۱٬۲۵۰ تومان");
  assert.equal(utils.packagePrice(0), "۰ تومان");
  assert.equal(utils.packageMeasure("10", "گیگابایت"), "۱۰ گیگابایت");
  assert.equal(utils.packageMeasure("2048", "گیگابایت", 1024), "۲ گیگابایت");
  assert.equal(utils.packageMeasure("8192", "مگابیت", 1024), "۸ مگابیت");
  for (const invalid of [null, undefined, "", "unknown", -1, Infinity]) {
    assert.equal(utils.packagePrice(invalid), "قیمت نامشخص");
  }
});

test("catalog sorting does not mutate query data and upgrade quotes accept an object or a list", () => {
  const source = [{ ID: "large", speed: 8192 }, { ID: "small", speed: 2048 }];
  utils.packageRecords(source).sort((a, b) => a.speed - b.speed);
  assert.deepEqual(source.map((item) => item.ID), ["large", "small"]);
  const quote = { realPrice: 12500, remainedMonth: 3 };
  assert.deepEqual(utils.saleRecords({ saleInfo: quote }), [quote]);
  assert.deepEqual(utils.saleRecords({ saleInfo: [quote] }), [quote]);
  assert.deepEqual(utils.saleRecords({ saleInfo: null }), []);
  assert.deepEqual(utils.saleRecords(null), []);
});

test("free-night and bandwidth requests use the supplied operation, change type, and subscription", async () => {
  const calls = [];
  const response = { saleInfo: { realPrice: 12500, remainedMonth: 3 } };
  const actions = loadModule("actions/serviceUpgradePackages.ts", {
    "./callApi": {
      callCrmApi: async (operation, payload) => {
        calls.push({ operation, payload });
        return { result: 1, response };
      },
      isFetchError: () => false,
    },
    "./errorLog": { errorLog: async () => {} },
  });
  assert.deepEqual(await actions.getFreeNightInfo("member-a"), { ok: true, data: response });
  assert.deepEqual(await actions.getBandwidthUpgradePackages("member-b"), { ok: true, data: response });
  assert.deepEqual(calls, [
    { operation: "changeServiceToUp", payload: { username: "member-a", changeType: 1 } },
    { operation: "changeServiceToUp", payload: { username: "member-b", changeType: 2 } },
  ]);
  assert.equal((await actions.getFreeNightInfo("")).ok, false);
  assert.equal(calls.length, 2);
});

test("upgrade API errors remain errors instead of an empty catalog", async () => {
  const actions = loadModule("actions/serviceUpgradePackages.ts", {
    "./callApi": {
      callCrmApi: async () => ({ result: 0, message: "Unavailable" }),
      isFetchError: () => false,
    },
    "./errorLog": { errorLog: async () => {} },
  });
  assert.deepEqual(await actions.getFreeNightInfo("member-a"), { ok: false, message: "Unavailable" });
});

test("upgrade query keys separate subscriptions and disabled queries have no username", async () => {
  const calls = [];
  const hooks = loadModule("hooks/useServiceUpgradePackages.ts", {
    "@tanstack/react-query": { useQuery: (options) => options },
    "@/actions/serviceUpgradePackages": {
      getFreeNightInfo: async (username) => { calls.push(["night", username]); },
      getBandwidthUpgradePackages: async (username) => { calls.push(["bandwidth", username]); },
    },
  });
  assert.notDeepEqual(hooks.useFreeNightInfo("member-a").queryKey, hooks.useFreeNightInfo("member-b").queryKey);
  assert.notDeepEqual(hooks.useBandwidthUpgradePackages("member-a").queryKey, hooks.useBandwidthUpgradePackages("member-b").queryKey);
  assert.equal(hooks.useFreeNightInfo("").enabled, false);
  assert.equal(hooks.useBandwidthUpgradePackages("").enabled, false);
  await hooks.useFreeNightInfo("member-a").queryFn();
  await hooks.useBandwidthUpgradePackages("member-b").queryFn();
  assert.deepEqual(calls, [["night", "member-a"], ["bandwidth", "member-b"]]);
});

test("each catalog renders fetched data and provides a payment target for the same subscription", () => {
  const user = { serviceType: "adslPishgaman", providerID: "1", intUserID: "17", hasStaticIp: false };
  const Catalog = () => null;
  const Tabs = () => null;
  const emptyQuery = { data: { ok: true, data: null }, isPending: false, isError: false, error: null, refetch: () => {} };
  const cases = [
    { file: "trafficPackages/trafficPackages.tsx", hook: "useActiveTrafficPackages", value: [{ ID: "t1", extraGigAmount: "10", extraGigPriceAmount: "12500" }], expected: "۱۰ گیگابایت" },
    { file: "servicePackages/servicePackages.tsx", hook: "useActiveServicePackages", value: [{ ID: "s1", bandWidth: "8192", validityTime: "3", traffic: "100", price: "12500" }], expected: "۸ مگابیت بر ثانیه" },
    { file: "sparklerPackages/sparklerPackages.tsx", hook: "useActiveSparklerPackages", value: [{ ID: "f1", traffic: "2048", validityTime: "7", price: "12500" }], expected: "۲ گیگابایت" },
    { file: "staticIpPackages/staticIpPackages.tsx", hook: "useActiveStaticIpPackages", value: [{ requestIpTime: 6, realPrice: 12500 }], expected: "۶ ماه" },
    { file: "freeNight/freeNight.tsx", hook: "useFreeNightInfo", value: { saleInfo: { realPrice: 12500, remainedMonth: 3 } }, expected: "۳ ماه" },
    { file: "bandwidthUpgrade/bandwidthUpgrade.tsx", hook: "useBandwidthUpgradePackages", value: { saleInfo: [{ speed: 8192, realPrice: 12500, remainedMonth: 3 }] }, expected: "۸ مگابیت بر ثانیه" },
  ];
  function findCatalog(element) {
    if (!element || typeof element !== "object") return undefined;
    if (element.type === Catalog) return element;
    if (element.type === Tabs) {
      const panel = element.props.items[0].children;
      return findCatalog(panel.type(panel.props));
    }
    const children = element.props?.children;
    for (const child of Array.isArray(children) ? children : [children]) {
      const found = findCatalog(child);
      if (found) return found;
    }
  }
  for (const item of cases) {
    const options = { ...emptyQuery, data: { ok: true, data: item.value } };
    const hook = () => options;
    const { default: Component } = loadModule("components/dashboard/packages/" + item.file, {
      react: { useState: (value) => [value, () => {}] },
      antd: { Tabs, Segmented: () => null, Alert: () => null, Button: () => null },
      ["@/hooks/" + item.hook]: { [item.hook]: hook },
      "@/hooks/useServiceUpgradePackages": { useFreeNightInfo: hook, useBandwidthUpgradePackages: hook },
      "@/hooks/useUserStaticIpInfo": { useUserStaticIpInfo: () => emptyQuery },
      "../../operations/info/ip": { __esModule: true, default: () => null },
      "../PackageCatalog": { __esModule: true, default: Catalog },
      "../PackageFeedback": { PackageEmpty: () => null, PackageError: () => null },
      "../paymentModal/paymentTypes": paymentTypes,
      "../packageUtils": utils,
      "./sparklerlawsModal": { __esModule: true, default: () => null },
    });
    const catalog = findCatalog(Component({ user, username: "member-a" }));
    assert.ok(catalog, item.file);
    assert.equal(catalog.props.username, "member-a");
    assert.equal(catalog.props.packages.length, 1);
    assert.equal(catalog.props.packages[0].price, 12500);
    assert.ok(catalog.props.packages[0].details.some((detail) => detail.value === item.expected), item.file);
    assert.ok(catalog.props.packages[0].payment?.operation, item.file);
  }
});

test("renewal tabs group offers, festival and service categories and filter by duration", () => {
  const records = [
    { ID: "silver-offer", serviceCategory: "2", isOffer: "1", validityTime: "12.00" },
    { ID: "expire-offer", serviceCategory: "1", serviceStatus: 5, isOffer: true, validityTime: 3 },
    { ID: "bronze-fast", serviceCategory: 1, validityTime: "3.00", bandWidth: "8192" },
    { ID: "festival", serviceCategory: "1", serviceStatus: "4", validityTime: "6" },
    { ID: "flagged-festival", serviceCategory: "2", isForFestival: "on", validityTime: "3" },
    { ID: "high-volume", serviceCategory: "4", validityTime: "12" },
    { ID: "other", serviceCategory: "7", validityTime: "6" },
    { ID: "bronze-slow", serviceCategory: "1", validityTime: 3, bandWidth: 2048 },
    { ID: "bronze-six-month", serviceCategory: "1", validityTime: "6.00", bandWidth: 2048 },
    { ID: "inactive", serviceCategory: "1", serviceStatus: "5", validityTime: "3" },
  ];
  const Tabs = () => null;
  const Segmented = () => null;
  const Catalog = () => null;
  let duration;
  const { default: ServicePackages } = loadModule("components/dashboard/packages/servicePackages/servicePackages.tsx", {
    react: { useState: (initialValue) => [duration ?? initialValue, (value) => { duration = value; }] },
    antd: { Tabs, Segmented },
    "@/hooks/useActiveServicePackages": {
      useActiveServicePackages: () => ({ data: { ok: true, data: records } }),
    },
    "../PackageCatalog": { __esModule: true, default: Catalog },
    "../paymentModal/paymentTypes": paymentTypes,
    "../packageUtils": utils,
  });

  function tabsFor(serviceType) {
    const tabs = ServicePackages({ user: { serviceType, intUserID: "17", providerID: "1" }, username: "member-a" });
    assert.equal(tabs.type, Tabs);
    return tabs.props.items;
  }

  function catalogFor(tab) {
    const { type: Panel, props } = tab.children;
    const catalog = Panel(props);
    assert.equal(catalog.type, Catalog);
    return catalog;
  }

  function packageIds(tab) {
    return catalogFor(tab).props.packages.map((item) => item.id);
  }

  const adsl = tabsFor("adslPishgaman");
  assert.deepEqual(adsl.map(({ key }) => key), ["offers", "festival", "bronze", "silver", "high-volume-silver", "other"]);
  assert.deepEqual(adsl.map(packageIds), [
    ["silver-offer", "expire-offer"],
    ["flagged-festival", "festival"],
    ["bronze-slow", "bronze-fast", "bronze-six-month"],
    ["silver-offer"],
    ["high-volume"],
    ["other"],
  ]);
  assert.equal(adsl.find(({ key }) => key === "silver").label, "نقره‌ای کم‌حجم");

  const bronze = adsl.find(({ key }) => key === "bronze");
  const durationFilter = catalogFor(bronze).props.children[0].props.children;
  assert.equal(durationFilter.type, Segmented);
  assert.deepEqual(durationFilter.props.options.map(({ value }) => value), ["all", "3", "6"]);
  durationFilter.props.onChange("3");
  assert.deepEqual(packageIds(bronze), ["bronze-slow", "bronze-fast"]);

  duration = undefined;
  const wireless = tabsFor("wirelessPishgaman");
  assert.equal(wireless.find(({ key }) => key === "silver").label, "نقره‌ای");
  assert.ok(!wireless.some(({ key }) => key === "high-volume-silver"));
  assert.deepEqual(packageIds(wireless.find(({ key }) => key === "other")), ["other", "high-volume"]);
});

test("payment totals include discounts, SMS, and exact tax without accepting invalid amounts", () => {
  assert.deepEqual(paymentUtils.paymentTotals({ price: 100000, discountPrice: 25000, smsPrice: 12000, vatRate: 0.1 }), {
    servicePrice: 100000, discountPrice: 25000, smsPrice: 12000, subtotal: 87000,
    vatAmount: 8700, paymentAmount: 95700, discountWithVat: 27500,
  });
  assert.equal(paymentUtils.paymentTotals({ price: 100, vatRate: 0.29 }).vatAmount, 29);
  assert.throws(() => paymentUtils.paymentTotals({ price: 100, discountPrice: 101, vatRate: 0.1 }));
  assert.throws(() => paymentUtils.paymentTotals({ price: -1, vatRate: 0.1 }));
  assert.throws(() => paymentUtils.paymentTotals({ price: Infinity, vatRate: 0.1 }));
  assert.throws(() => paymentUtils.paymentTotals({ price: 100, vatRate: 10 }));
  assert.throws(() => paymentUtils.paymentTotals({ price: Number.MAX_SAFE_INTEGER, vatRate: 1 }));
});

test("the bank payload retains the selected username, package, and change parameters", () => {
  const user = { netAccUsername: "member-a", netAccPassword: "test-password", intUserID: "17", serviceTypeID: "33", serviceType: "adslPishgaman" };
  const payment = paymentTypes.getPackagePayment("bandwidth", user, { speed: 8192 });
  const totals = paymentUtils.paymentTotals({ price: 100000, vatRate: 0.1 });
  const payload = paymentUtils.buildPaymentPayload({ user, username: "member-a", payment, totals, discount: null, sendSms: true, vatRate: 0.1 });
  assert.equal(payload.username, "member-a");
  assert.equal(payload.intUserID, "17");
  assert.equal(payload.operation, "changeServiceToUp");
  assert.equal(payload.changeType, 2);
  assert.equal(payload.newServiceSpeed, 8192);
  assert.equal(payload.paymentAmount, 110000);
  assert.equal(payload.totalVatAmount, 10000);
  assert.equal(paymentTypes.getPackagePayment("staticIp", user, { requestIpTime: 6 }).requestIpTime, 6);
  assert.equal(paymentTypes.getPackagePayment("traffic", user, { ID: "t1", packageLimitation: true }).disabled, true);
});

test("encrypted payment chunks preserve UTF-8 data and the gateway separator", () => {
  const payload = { username: "عضو🙂".repeat(60), operation: "changeServiceToUp", paymentAmount: 1000 };
  const chunks = [];
  const encrypted = paymentUtils.encryptPaymentPayload(payload, (chunk) => {
    assert.ok(Buffer.byteLength(chunk, "utf8") <= 110);
    chunks.push(chunk);
    return Buffer.from(chunk).toString("base64");
  });
  assert.ok(chunks.length > 1);
  assert.deepEqual(JSON.parse(encrypted.split("&&|,|&&").map((chunk) => Buffer.from(chunk, "base64").toString("utf8")).join("")), payload);
  assert.throws(() => paymentUtils.encryptPaymentPayload(payload, () => false));
  assert.throws(() => paymentUtils.encryptPaymentPayload(undefined, () => "unused"));
});
