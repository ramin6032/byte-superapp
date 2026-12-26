"use client";
import { Divider, Empty } from "antd";
import { serviceTypeInfo, lang } from "@/lib/constants";
import { useMemo } from "react";
import { isMobile } from "react-device-detect";
import Loading from "../loading";
import { EmptyIcon } from "@/lib/icons";
import { useQuery } from "@tanstack/react-query";
import {
  getUserData,
  getUserLoyalityDiscountInfo,
  getTrafficPackages as getPackages,
} from "@/server/actions";
import MobilePackageShow from "./mobile";

export default function TrafficPackages() {
  const userData = useQuery({
    queryKey: ["userData"],
    queryFn: () => getUserData(),
    staleTime: Infinity,
  });

  const nationalCode =
    userData.data?.userInfo?.personType == 1
      ? userData.data?.userInfo?.nationalCode
      : userData.data?.userInfo?.companyNationalID;

  const userLoyalityDiscountInfo = useQuery({
    queryKey: ["userLoyalityDiscountInfo"],
    staleTime: Infinity,
    queryFn: () =>
      getUserLoyalityDiscountInfo({
        nationalCode,
      }),
    enabled: !!nationalCode,
  });

  const user = userData.data?.userInfo;
  const getTrafficPackages = useQuery({
    queryKey: ["trafficPackages", user?.serviceCategory],
    queryFn: () => getPackages(user?.serviceCategory),
    staleTime: Infinity,
    enabled:
      user?.serviceType === "wifiMobilePishgaman" || !!user?.serviceCategory,
  });

  // عملیات فیلترینگ و مرتب سازی
  const trafficPackages = useMemo(() => {
    const packages = getTrafficPackages.data?.result
      ? getTrafficPackages.data?.response
      : [];

    if (packages && user) {
      if (user?.serviceType === "adslPishgaman") {
        // ***سرویس های Fup***//
        if (user.hasFUP) {
          return packages
            .filter((item) => item.extraGigFor === "3")
            .filter((item) =>
              item.tciCentersID.includes("," + user.tciID + ","),
            )
            .filter((item) =>
              item.forServiceCategories.includes(
                "," + user.serviceCategory + ",",
              ),
            )
            .sort((a, b) => a.extraGigAmount - b.extraGigAmount);
        }

        // ***سرویس های غیر Fup***//
        return packages
          .filter((item) => item.extraGigFor !== "3")
          .filter((item) => item.tciCentersID.includes("," + user.tciID + ","))
          .sort((a, b) => a.extraGigAmount - b.extraGigAmount);
      }

      if (user?.serviceType === "wirelessPishgaman") {
        return packages
          ?.filter((item) =>
            item.wirelessAntennasID.includes(`,${user.wirelessAntennas},`),
          )
          .sort((a, b) => a.extraGigAmount - b.extraGigAmount);
      }

      if (user?.serviceType === "wifiMobilePishgaman") {
        return packages.sort((a, b) => a.extraGigAmount - b.extraGigAmount);
      }

      return [];
    }
  }, [user, getTrafficPackages.data]);

  //مقادیر لازم برای مودال پرداخت
  const paymentProps = useMemo(() => {
    if (user?.serviceType === "adslPishgaman")
      return {
        workflowID: serviceTypeInfo.adsl.workflowID.traffic,
        operation: serviceTypeInfo.adsl.operation.traffic,
      };
    if (user?.serviceType === "wirelessPishgaman")
      return {
        workflowID: serviceTypeInfo.wireless.workflowID?.traffic,
        operation: serviceTypeInfo.wireless.operation?.traffic,
      };
    if (user?.serviceType === "wifiMobilePishgaman")
      return {
        workflowID: serviceTypeInfo.wifiMobile.workflowID.traffic,
        operation: serviceTypeInfo.wifiMobile.operation.traffic,
      };
    return {};
  }, [user]);

  //ضریب مصرف داخلی
  // const coefficient = useMemo(() => {
  //   if (user?.serviceType === "adslPishgaman")
  //     return serviceTypeInfo.adsl.internalTrafficConsumptionFactor;
  //   if (user?.serviceType === "wirelessPishgaman")
  //     return serviceTypeInfo.wireless.internalTrafficConsumptionFactor;
  //   if (user?.serviceType === "wifiMobilePishgaman")
  //     return serviceTypeInfo.wifiMobile.internalTrafficConsumptionFactor;
  // }, [user]);

  const renderPackage = useMemo(
    () =>
      trafficPackages?.map((traffic) => {
        const LoyalityDiscountList = userLoyalityDiscountInfo.data || [];
        const loyalityDiscountForthisPackage = (trafficPackage) => {
          let loyalityDiscountInfo;
          LoyalityDiscountList.forEach((loyalItem) => {
            if (
              loyalItem.saleType === ",109," ||
              loyalItem.saleType === ",141,"
            ) {
              let isDiscountForThisPackage = false;
              let isDiscountForThisSale = false;

              //check packageCategories
              if (loyalItem.packageCategories === ",all,") {
                isDiscountForThisPackage = true;
              } else {
                loyalItem.packageCategories
                  .split(",")
                  .forEach((loyalPackageCategoryItem) => {
                    if (
                      trafficPackage.forServiceCategories.includes(
                        loyalPackageCategoryItem,
                      )
                    )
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
                      if (trafficPackage.ID === loyalsalePackagesItem)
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
                    (trafficPackage.extraGigPriceAmount *
                      loyalItem.discountPercent) /
                      100 >
                    parseInt(loyalItem.maxOffer)
                      ? trafficPackage.extraGigPriceAmount -
                        parseInt(loyalItem.maxOffer)
                      : (trafficPackage.extraGigPriceAmount *
                          (100 - loyalItem.discountPercent)) /
                        100,
                  useDiscountCodeStatus: loyalItem.discountCodeIsAllowed
                    ? true
                    : false,
                };
              }
            }
          });
          return loyalityDiscountInfo;
        };

        const loyality = loyalityDiscountForthisPackage(traffic) || {};

        if (isMobile && traffic.isForMobile)
          return (
            <MobilePackageShow
              loyality={loyality}
              traffic={traffic}
              paymentProps={paymentProps}
              key={traffic.ID}
            />
          );

        if (!isMobile && traffic.isForDesktop)
          return (
            <MobilePackageShow
              loyality={loyality}
              traffic={traffic}
              paymentProps={paymentProps}
              key={traffic.ID}
            />
          );

        if (user?.serviceType === "wifiMobilePishgaman") {
          return (
            <MobilePackageShow
              loyality={loyality}
              traffic={traffic}
              paymentProps={paymentProps}
              key={traffic.ID}
            />
          );
        }
        return;
      }),
    [
      paymentProps,
      trafficPackages,
      user?.serviceType,
      userLoyalityDiscountInfo.data,
    ],
  );

  if (getTrafficPackages.isLoading || userData.isLoading) return <Loading />;

  // if(appStatus.data.adslBuyTrafficIsLock && user.serviceType==='adlsPishgaman') return<p>{appStatus.data.adslBuyTrafficIsLock}</p>

  if (user.customerServiceType === "3")
    return (
      <Empty
        className="mt-4"
        image={<EmptyIcon />}
        styles={{ image: { height: 80 } }}
        description={lang.shoppingPage.traffic.unlimitedBandMessage}
      />
    );

  if (user.isExpired)
    return (
      <Empty
        className="mt-4"
        image={<EmptyIcon />}
        styles={{ image: { height: 80 } }}
        description={lang.shoppingPage.isExpired}
      />
    );

  return (
    <>
      {isMobile ? null : <Divider className="m-0" />}

      <div className={`packageCards-container shopping`}>{renderPackage}</div>
    </>
  );
}
