import Loading from "../loading";
import MobilePackageShow from "./mobile";
import { Empty, Tag } from "antd";
import { lang } from "@/lib/constants";
import { useEffect, useState } from "react";
import { EmptyIcon } from "@/lib/icons";

export default function OfferPackages({
  packages,
  loyalityFunction,
  paymentProps,
}) {
  const [packagesRenderedList, setPackagesRenderedList] = useState([]);
  const [services, setServices] = useState([]); //ادغام سرویس های پیشنهادی و منقضی
  const { opinionServices, expireUsersServices } = packages;

  useEffect(() => {
    //منقضی و پیشنهادی
    if (opinionServices.response && expireUsersServices.response) {
      setServices([
        ...opinionServices.response,
        ...expireUsersServices.response,
      ]);
    }

    //فقط پیشنهادی وجود دارد
    if (opinionServices.response && !expireUsersServices.response) {
      setServices(opinionServices.response);
    }

    //فقط منقضی وجود دارد
    if (!opinionServices.response && expireUsersServices.response) {
      setServices(expireUsersServices.response);
    }
  }, [opinionServices, expireUsersServices]);

  useEffect(() => {
    if (services.length) {
      const renderPackage = services.map((service, index) => {
        const loyality = loyalityFunction(service);
        return (
          <MobilePackageShow
            loyality={loyality}
            service={service}
            paymentProps={paymentProps}
            key={service.ID}
            index={index}
            opinionServices
          />
        );
      });
      setPackagesRenderedList(renderPackage);
    }
  }, [services, loyalityFunction, paymentProps]);

  if (packagesRenderedList.length) {
    return (
      <div className="shopping">
        <div className="packageCards-container pt-0">
          <p className="helpInfo">
          سرویس های دارای نشانه <Tag color="blue">پیشنهاد</Tag>با در نظر گرفتن کیفیت ارتباط، مصرف ترافیک و خرید های شما، [توسط هوش مصنوعی] برای شما پیشنهاد شده است
          </p>
          {packagesRenderedList}
        </div>
      </div>
    );
  }

  if (opinionServices.result === 0 && opinionServices.message) {
    return (
      <div className="px-2 ">
        <Empty
          image={<EmptyIcon />}
          description={<p>{opinionServices.message}</p>}
        ></Empty>
      </div>
    );
  }

  return <Loading />;
}
