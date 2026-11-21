"use client";
import { useState } from "react";
import { Segmented } from "antd";
import Request from "./request/request";
import ReserveServices from "./reserveServices/reserveServices";
import IpInformation from "./info/information";
import DiscountCodes from "./discountCodes/discountCodes";

export default function Operations() {
  const [activeItem, setActiveItems] = useState("reserve");
  const items = [
    { label: "فعالسازی", value: "reserve" },
    { label: "درخواست ها", value: "request" },
    { label: "کدهای تخفیف", value: "discountCode" },
    { label: "IP / فشفشه", value: "ip" },
  ];
  return (
    <div className="h-100 d-flex flex-column gap-2">
      <Segmented
        options={items}
        block
        size="large"
        value={activeItem}
        onChange={setActiveItems}
      />

      <div className="boxShadow boxRounded px-3 h-100  pb-3">
        {activeItem === "request" && <Request />}
        {activeItem === "reserve" && <ReserveServices />}
        {activeItem === "ip" && <IpInformation />}
        {activeItem === "discountCode" && <DiscountCodes />}
      </div>
    </div>
  );
}
