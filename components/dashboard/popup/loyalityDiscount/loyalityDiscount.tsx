"use client";

import { useEffect, useMemo, useState } from "react";
import { Modal, Table } from "antd";
import type { TableProps } from "antd";
import type { LoyaltyDiscountInfo } from "@/actions/loyaltyDiscountAction";
import { useUserInfo } from "@/hooks/useUserInfo";
import { useUserLoyalityDiscountInfo } from "@/hooks/useUserLoyalityDiscountInfo";
import Image from "next/image";

type LoyalityDiscountProps = {
  username: string;
};

export default function LoyalityDiscount({ username }: LoyalityDiscountProps) {
  const [isOpenModal, setIsOpenModal] = useState(false);
  const userInfo = useUserInfo(username);
  const user = userInfo.data?.ok ? userInfo.data.data : undefined;

  const isPerson = String(user?.personType) === "1";
  const nationalCode = isPerson ? user?.nationalCode : user?.companyNationalID;
  const intUserID = user?.intUserID ? Number(user.intUserID) : undefined;

  const loyaltyQuery = useUserLoyalityDiscountInfo({
    nationalCode: nationalCode ?? "",
    netAccUsername: user?.netAccUsername ?? "",
    serviceType: user?.serviceType ?? "",
    intUserID,
  });

  const discountList = useMemo<LoyaltyDiscountInfo[]>(() => {
    if (!loyaltyQuery.data?.ok) return [];
    return Array.isArray(loyaltyQuery.data.data) ? loyaltyQuery.data.data : [];
  }, [loyaltyQuery.data]);

  useEffect(() => {
    if (discountList.length === 0) return;
    if (sessionStorage.getItem("discountCodeModalStatus")) return;

    const timer = window.setTimeout(() => setIsOpenModal(true), 0);
    return () => window.clearTimeout(timer);
  }, [discountList]);

  const handleCancel = () => {
    setIsOpenModal(false);
    sessionStorage.setItem("discountCodeModalStatus", "true");
  };

  const columns: TableProps<LoyaltyDiscountInfo>["columns"] = [
    {
      title: "سفارش",
      dataIndex: "saleTypeName",
      key: "saleTypeName",
    },
    {
      title: "تخفیف",
      dataIndex: "discountPercent",
      key: "discountPercent",
      render: (_, row) => <span>{`%${row.discountPercent}`}</span>,
    },
    {
      title: "زمان",
      dataIndex: "remaindedDays",
      key: "remaindedDays",
      render: (_, row) => (
        <span className="w-1/3">
          {Number(row.remaindedDays) === 1
            ? "فقط امروز"
            : `${row.remaindedDays} روز`}
        </span>
      ),
    },
  ];

  if (isOpenModal)
    return (
      <Modal
        open={isOpenModal}
        closable
        onCancel={handleCancel}
        footer={false}
        width={850}
        title="تخفیف لحظه ای"
      >
        <div className="rounded p-3 flex flex-wrap justify-center items-center gap-3">
          <div
            className="flex items-center justify-center rounded "
            style={{ width: 300, height: 300 }}
          >
            <Image
              src="/images/loyalityDiscount.svg"
              alt="تخفیف لحظه ای"
              width={300}
              height={300}
              style={{ width: "min(100% , 300px)" }}
            />
          </div>
          <div style={{ lineHeight: "2rem", maxWidth: "400px" }}>
            <span style={{ fontWeight: 700 }}>
              {isPerson ? user?.userNameFamily : user?.companyName}
            </span>{" "}
            عزیز
            <p style={{ lineHeight: "1.5rem" }} className="mb-3">
              به پاس همراهی شما ، امکان دریافت تخفیف روی بسته های منتخب ، به شرح
              زیر برای شما فراهم شده است:
            </p>
            <Table
              columns={columns}
              dataSource={discountList}
              pagination={false}
            />
          </div>
        </div>
      </Modal>
    );
  return null;
}
