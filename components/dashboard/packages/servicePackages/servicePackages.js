"use client";
import { useState, useEffect } from "react";
import { Divider, Empty, Tabs } from "antd";
import { useQuery } from "@tanstack/react-query";
import OfferPackages from "./offerPackages";
import ShowPackages from "./showPackages";
import { isDesktop, isMobile } from "react-device-detect";
import { lang } from "@/lib/constants";
import { Drawer } from "antd";
import SupportDetails from "./details/supportDetails";
import ServiceDetails from "./details/serviceDetails";
import { EmptyIcon } from "@/lib/icons";
import {
  getUserData,
  getServerInfo as getServerData,
  getServicePackages as getPackages,
  getOpinionServicePackages,
  getServicePackagesForExpireUsers,
  getUserLoyalityDiscountInfo,
} from "@/server/actions";

export default function ServicePackagesTab() {
  const [detectedDevice, setDetectedDevice] = useState();
  const [silverServices, setSilverServices] = useState({});
  const [bronzeServices, setBronzeServices] = useState({});
  const [smallVolumSilverServices, setSmallVolumSilverServices] = useState({});
  const [largeVolumSilverServices, setLargeVolumSilverServices] = useState({});
  const [opinionServices, setOpinionServices] = useState([]);
  const [expireUsersServices, setExpireUsersServices] = useState([]);
  const [festivalServices, setFestivalServices] = useState({});
  const [openDrawer, setOpenDrawer] = useState(false);

  const getServicePackages = useQuery({
    queryKey: ["servicePackages"],
    queryFn: () => getPackages(),
    staleTime: Infinity,
  });

  const userData = useQuery({
    queryKey: ["userData"],
    queryFn: () => getUserData(),
    staleTime: Infinity,
  });
  const user = userData.data?.userInfo;

  const getServerInfo = useQuery({
    queryKey: ["serverInfo"],
    queryFn: () => getServerData(),
    staleTime: Infinity,
  });
  const serverInfo = getServerInfo.data;

  const getOpinionServices = useQuery({
    queryKey: ["opinionService"],
    queryFn: () => getOpinionServicePackages(),
    staleTime: Infinity,
  });

  const getexpireUsersServices = useQuery({
    queryKey: ["expireUsersService"],
    queryFn: () => getServicePackagesForExpireUsers(),
    staleTime: Infinity,
  });

  //تخفیف لحظه ای
  const nationalCode =
    userData.data?.userInfo?.personType == 1
      ? userData.data?.userInfo?.nationalCode
      : userData.data?.userInfo?.companyNationalID;

  const userLoyalityDiscountInfo = useQuery({
    queryKey: ["userLoyalityDiscountInfo"],
    queryFn: () =>
      getUserLoyalityDiscountInfo({
        nationalCode,
      }),
    enabled: !!nationalCode,
    staleTime: Infinity,
  });
  const LoyalityDiscountList = userLoyalityDiscountInfo.data || [];

  //پیشنهادی ها
  useEffect(() => {
    if (getOpinionServices.data) {
      setOpinionServices({
          ...getOpinionServices.data,
          response: getOpinionServices.data.response?.map(service => ({...service,isOffer:true}))
        });
      console.log('getOpinionServices',getOpinionServices.data)
    }
  }, [getOpinionServices.data]);

  //منقضی ها
  useEffect(() => {
    if (getexpireUsersServices.data) {
      setExpireUsersServices(getexpireUsersServices.data);
    }
  }, [getexpireUsersServices.data]);

  //servicePackages
  useEffect(() => {
    if (getServicePackages.data && userData.data) {
      const user = userData.data?.userInfo;
      if (getServicePackages.data?.result) {
        //adsl
        if (user.serviceType === "adslPishgaman") {
          const filterPackages = getServicePackages.data.response
            .filter((item) => item.serviceStatus !== "4")
            .filter((item) => item.serviceStatus !== "5")
            .filter((item) =>
              item.tciCentersID.includes("," + user.tciID + ",")
            );

          //festival
          const festival = getServicePackages.data.response
            .filter((item) => item.serviceStatus === "4")
            .filter((item) =>
              item.tciCentersID.includes("," + user.tciID + ",")
            );
          setFestivalServices(
            festival.length
              ? { result: 1, response: festival }
              : { result: 0, message: lang.shoppingPage.noPackageMessage }
          );

          //سرویس های برنزی
          const bronze = filterPackages
            .filter((item) => item.serviceCategory === "1")
            .sort((a, b) => a.bandWidth - b.bandWidth);
          const bronze_1 = bronze.filter(
            (service) => service.validityTime === "1.00"
          );
          const bronze_3 = bronze.filter(
            (service) => service.validityTime === "3.00"
          );
          const bronze_6 = bronze.filter(
            (service) => service.validityTime === "6.00"
          );
          const bronze_12 = bronze.filter(
            (service) => service.validityTime === "12.00"
          );
          setBronzeServices(
            bronze.length
              ? {
                  result: 1,
                  _1: bronze_1,
                  _3: bronze_3,
                  _6: bronze_6,
                  _12: bronze_12,
                }
              : { result: 0, message: lang.shoppingPage.noPackageMessage }
          );

          //سرویس های نقره ای کم حجم
          const smallVolumSilver = filterPackages
            .filter((item) => item.serviceCategory === "2")
            .sort((a, b) => a.bandWidth - b.bandWidth);
          const smallVolumSilver_1 = smallVolumSilver.filter(
            (service) => service.validityTime === "1.00"
          );
          const smallVolumSilver_3 = smallVolumSilver.filter(
            (service) => service.validityTime === "3.00"
          );
          const smallVolumSilver_6 = smallVolumSilver.filter(
            (service) => service.validityTime === "6.00"
          );
          const smallVolumSilver_12 = smallVolumSilver.filter(
            (service) => service.validityTime === "12.00"
          );
          setSmallVolumSilverServices(
            smallVolumSilver.length
              ? {
                  result: 1,
                  _1: smallVolumSilver_1,
                  _3: smallVolumSilver_3,
                  _6: smallVolumSilver_6,
                  _12: smallVolumSilver_12,
                }
              : { result: 0, message: lang.shoppingPage.noPackageMessage }
          );

          //سرویس های نقره ای پرحجم
          const largeVolumSilver = filterPackages
            .filter((item) => item.serviceCategory === "4")
            .sort((a, b) => a.bandWidth - b.bandWidth);
          const largeVolumSilver_1 = largeVolumSilver.filter(
            (service) => service.validityTime === "1.00"
          );
          const largeVolumSilver_3 = largeVolumSilver.filter(
            (service) => service.validityTime === "3.00"
          );
          const largeVolumSilver_6 = largeVolumSilver.filter(
            (service) => service.validityTime === "6.00"
          );
          const largeVolumSilver_12 = largeVolumSilver.filter(
            (service) => service.validityTime === "12.00"
          );
          setLargeVolumSilverServices(
            largeVolumSilver.length
              ? {
                  result: 1,
                  _1: largeVolumSilver_1,
                  _3: largeVolumSilver_3,
                  _6: largeVolumSilver_6,
                  _12: largeVolumSilver_12,
                }
              : { result: 0, message: lang.shoppingPage.noPackageMessage }
          );
        }

        //wireless
        if (user.serviceType === "wirelessPishgaman") {
          const filterPackages = user.useType //تجاری و خانگی
            ? getServicePackages.data.response
                .filter((item) => item.serviceStatus !== "4")
                .filter((item) => item.serviceStatus !== "5")
                .filter((item) =>
                  item.wirelessAntennasID.includes(
                    "," + user.wirelessAntennas + ","
                  )
                )
                .filter((item) =>
                  item.useType.includes("," + user.useType + ",")
                )
            : getServicePackages.data.response
                .filter((item) => item.serviceStatus !== "4")
                .filter((item) => item.serviceStatus !== "5")
                .filter((item) =>
                  item.wirelessAntennasID.includes(
                    "," + user.wirelessAntennas + ","
                  )
                );

          //festival
          const festival = getServicePackages.data.response
            .filter((item) => item.serviceStatus === "4")
            .filter((item) =>
              item.wirelessAntennasID.includes(
                "," + user.wirelessAntennas + ","
              )
            );
          setFestivalServices(
            festival.length
              ? { result: 1, response: festival }
              : { result: 0, message: lang.shoppingPage.noPackageMessage }
          );

          //سرویس های برنزی
          const bronze = filterPackages
            .filter((item) => item.serviceCategory === "1")
            .sort((a, b) => a.bandWidth - b.bandWidth);
          const bronze_3 = bronze.filter(
            (service) => service.validityTime === "3"
          );
          const bronze_6 = bronze.filter(
            (service) => service.validityTime === "6"
          );
          const bronze_12 = bronze.filter(
            (service) => service.validityTime === "12"
          );
          setBronzeServices(
            bronze.length
              ? {
                  result: 1,
                  _3: bronze_3,
                  _6: bronze_6,
                  _12: bronze_12,
                }
              : { result: 0, message: lang.shoppingPage.noPackageMessage }
          );

          //سرویس های نقره ای
          const silver = filterPackages
            .filter((item) => item.serviceCategory === "2")
            .sort((a, b) => a.bandWidth - b.bandWidth);

          const silver_3 = silver.filter(
            (service) => service.validityTime === "3"
          );
          const silver_6 = silver.filter(
            (service) => service.validityTime === "6"
          );
          const silver_12 = silver.filter(
            (service) => service.validityTime === "12"
          );
          setSilverServices(
            silver.length
              ? {
                  result: 1,
                  _3: silver_3,
                  _6: silver_6,
                  _12: silver_12,
                }
              : { result: 0, message: lang.shoppingPage.noPackageMessage }
          );
        }
      } else {
        setSilverServices({
          result: 0,
          message: lang.shoppingPage.noPackageMessage,
        });
        setBronzeServices({
          result: 0,
          message: lang.shoppingPage.noPackageMessage,
        });
        setSmallVolumSilverServices({
          result: 0,
          message: lang.shoppingPage.noPackageMessage,
        });
        setLargeVolumSilverServices({
          result: 0,
          message: lang.shoppingPage.noPackageMessage,
        });
        setFestivalServices({
          result: 0,
          message: lang.shoppingPage.noPackageMessage,
        });
      }
    }
  }, [getServicePackages.data, userData.data]);

  //وضعیت نوع دیوایس
  useEffect(() => {
    setDetectedDevice(true);
  }, []);

  //تابع محاسبه تخفیف لحظه ای برای سرویس
  const loyalityDiscountForthisPackage = (service) => {
    let loyalityDiscountInfo;
    LoyalityDiscountList.forEach((loyalItem) => {
      if (loyalItem.saleType === ",108," || loyalItem.saleType === ",144,") {
        let isDiscountForThisPackage = false;
        let isDiscountForThisSale = false;

        //check packageCategories
        if (loyalItem.packageCategories === ",all,") {
          isDiscountForThisPackage = true;
        } else {
          loyalItem.packageCategories
            .split(",")
            .forEach((loyalPackageCategoryItem) => {
              if (service.serviceCategory.includes(loyalPackageCategoryItem))
                isDiscountForThisPackage = true;
            });
        }
        // check salePackages
        if (isDiscountForThisPackage) {
          if (loyalItem.salePackages === ",all,") {
            isDiscountForThisSale = true;
          } else {
            loyalItem.salePackages
              .split(",")
              .forEach((loyalsalePackagesItem) => {
                if (service.ID === loyalsalePackagesItem)
                  isDiscountForThisSale = true;
              });
          }
        }

        if (isDiscountForThisPackage && isDiscountForThisSale) {
          loyalityDiscountInfo = {
            discountPercent: loyalItem.discountPercent,
            discountID: loyalItem.ID,
            discountCodeIsAlowed: loyalItem.discountCodeIsAllowed,
            priceAfterDiscount:
              (service.price * loyalItem.discountPercent) / 100 >
              parseInt(loyalItem.maxOffer)
                ? service.price - parseInt(loyalItem.maxOffer)
                : (service.price * (100 - loyalItem.discountPercent)) / 100,
            useDiscountCodeStatus: loyalItem.discountCodeIsAllowed
              ? true
              : false,
          };
        }
      }
    });
    return loyalityDiscountInfo;
  };

  const paymentProps = () => {
    if (userData.data?.userInfo?.serviceType === "adslPishgaman")
      return {
        workflowID: 108,
        operation: "adslRenewService",
      };
    if (userData.data?.userInfo?.serviceType === "wirelessPishgaman")
      return {
        workflowID: 144,
        operation: "wirelessRenewService",
      };
    return {};
  };
  const categoryTabs = [
    opinionServices.result || expireUsersServices.result
      ? {
          key: "1",
          label: "پیشنهادی",
          children: (
            <OfferPackages
              loyalityFunction={loyalityDiscountForthisPackage}
              packages={{ opinionServices, expireUsersServices }}
              paymentProps={paymentProps()}
            />
          ),
        }
      : {},
    (serverInfo?.isAdslRenewServiceFestival &&
      user?.serviceType === "adslPishgaman") ||
    (serverInfo?.isWirelessRenewServiceFestival &&
      user?.serviceType === "wirelessPishgaman")
      ? {
          key: "festival",
          label: "جشنواره",
          children: (
            <ShowPackages
              loyalityFunction={loyalityDiscountForthisPackage}
              packages={festivalServices}
              paymentProps={paymentProps()}
              serviceType={user?.serviceType}
              festival
            />
          ),
        }
      : {},
    {
      key: "2",
      label: "برنزی",
      children: (
        <ShowPackages
          loyalityFunction={loyalityDiscountForthisPackage}
          packages={bronzeServices}
          paymentProps={paymentProps()}
          serviceType={user?.serviceType}
        />
      ),
    },
    user?.serviceType === "wirelessPishgaman"
      ? {
          key: "3",
          label: "نقره ای",
          children: (
            <ShowPackages
              loyalityFunction={loyalityDiscountForthisPackage}
              packages={silverServices}
              paymentProps={paymentProps()}
              serviceType={user?.serviceType}
            />
          ),
        }
      : {},
    user?.serviceType === "adslPishgaman"
      ? {
          key: "4",
          label: "نقره ای کم حجم",
          children: (
            <ShowPackages
              loyalityFunction={loyalityDiscountForthisPackage}
              packages={smallVolumSilverServices}
              paymentProps={paymentProps()}
              serviceType={user?.serviceType}
            />
          ),
        }
      : {},
    user?.serviceType === "adslPishgaman"
      ? {
          key: "5",
          label: "نقره ای پر حجم",
          children: (
            <ShowPackages
              loyalityFunction={loyalityDiscountForthisPackage}
              packages={largeVolumSilverServices}
              paymentProps={paymentProps()}
              serviceType={user?.serviceType}
            />
          ),
        }
      : {},
  ];

  const helpTabs = [
    {
      key: "1",
      label: "راهنمای سرویس",
      children: <ServiceDetails vat={serverInfo.accVatAmount} />,
    },
    {
      key: "2",
      label: "راهنمای پشتیبانی",
      children: <SupportDetails />,
    },
  ];

  if (detectedDevice === undefined) return null;

  if (user.serviceType === "wifiMobilePishgaman")
    return (
      <Empty
        className="mt-4"
        image={<EmptyIcon />}
        styles={{ image: { height: 80 } }}
        description={"کاربران وای فای موبایل فقط مجاز به خرید ترافیک هستند.  "}
      />
    );

  if (user.customerServiceType === "3")
    return (
      <Empty
        className="mt-4"
        image={<EmptyIcon />}
        styles={{ image: { height: 80 } }}
        description="شما مشترک پهنای باند نامحدود هستید و قادر به تمدید سرویس نمی باشید"
      />
    );

  return (
    <>
      {isMobile ? null : <Divider className="m-0" />}

      <Tabs
        defaultActiveKey="1"
        className=" w-100"
        centered={user.serviceType === "wirelessPishgaman" || isDesktop}
        items={categoryTabs}
      />
      <div className="serviceHelper" onClick={() => setOpenDrawer(true)}>
        <label className="fs-7 lh-1 ">راهنمای سرویس</label>
      </div>
      <Drawer
        onClose={() => setOpenDrawer(false)}
        open={openDrawer}
        placement="bottom"
        title={false}
        style={{ header: { display: "none" }, body: { paddingTop: 0 } }}
        height={500}
        closeIcon={false}
      >
        <Tabs defaultActiveKey="1" items={helpTabs} type="card" />
      </Drawer>
    </>
  );
}
