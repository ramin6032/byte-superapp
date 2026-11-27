//this component is not used
import { addComma } from "@/lib/functions";
import { Badge, Button, Tag, Modal, Tabs } from "antd";
import PaymentModal from "../../paymentModal/paymentModal";
import { useState } from "react";
import ServiceDetails from "./details/serviceDetails";
import SupportDetails from "./details/supportDetails";

export default function DesktopPackageShow({
  loyality,
  service,
  paymentProps,
  index,
  opinionServices,
}) {
  const [isOpenModal, setIsOpenModal] = useState(false);
  const tabItems = [
    {
      key: "1",
      label: "جزئیات سرویس",
      children: (
        <ServiceDetails
          serviceCategory={service.serviceCategory}
          hasFUP={service.serviceGroup.includes("-PM-")}
        />
      ),
    },
  ];

  if (service.additionalServices)
    tabItems.push({
      key: "2",
      label: "جزئیات پشتیبانی",
      children: <SupportDetails supportLevel={service.additionalServices} />,
    });
  if (service.showPrice || loyality?.discountPercent)
    //for show discount
    return (
      <div>
        <Badge.Ribbon
          text={
            service.showPrice ? "تخفیف" : `${loyality?.discountPercent}% تخفیف`
          }
          color="cyan"
        >
          <div className="packageCard">
            <p className="text-center fs-1 packageCard-title text-light fw-medium py-2 ">
              <span dir="ltr">
                {service.bandWidth / 1024}{" "}
                <label className="fs-6 fw-normal">Mb</label>
              </span>
              <label className="fw-light fw-medium fs-6 d-block">{`${parseInt(
                service.validityTime
              )} ماهه`}</label>
            </p>
            <div className="packageCard-details">
              <div className="text-center fs-8 mt-2">
                {service.serviceGroup.includes("-PM-") ? (
                  <p className="packageTag">
                    <strong className="fs-5">{service.traffic}</strong> گیگابایت{" "}
                    <br /> ترافیک بین الملل ماهیانه
                  </p>
                ) : (
                  <p className="packageTag">
                    <strong className="fs-5">{service.traffic}</strong> گیگابایت{" "}
                    <br /> ترافیک بین الملل
                  </p>
                )}

                {service.additionalServices === "supportLevel-B" ? (
                  <p className="packageTag mt-1">پشتیبانی سطح B</p>
                ) : null}

                {service.additionalServices === "supportLevel-C" ? (
                  <p className="packageTag mt-1">پشتیبانی سطح C</p>
                ) : null}

                <Button
                  type="text"
                  className="mt-1 fw-light "
                  style={{ color: "#9E9E9E" }}
                  onClick={() => setIsOpenModal(true)}
                >
                  جزئیات
                </Button>
              </div>

              {loyality?.discountPercent ? (
                <p className="text-center text-decoration-line-through fs-6 fw-light py-2 ">
                  {addComma(service.price.slice(0, -1))}{" "}
                  <label className="fs-6">تومان</label>
                </p>
              ) : (
                <p className="text-center text-decoration-line-through fs-6 fw-light py-2 ">
                  {addComma(service.showPrice.slice(0, -1))}{" "}
                  <label className="fs-6">تومان</label>
                </p>
              )}
              <p className="text-center fs-5 fw-bold py-2  ">
                {addComma(service.price.slice(0, -1))}{" "}
                <label className="fs-6">تومان</label>
              </p>

              <div className="px-2  pb-2">
                <PaymentModal
                  price={service.price}
                  payAmount={loyality?.priceAfterDiscount || service.price}
                  title={`سرویس ${parseInt(service.validityTime)} ماهه ${
                    service.bandWidth / 1024
                  } مگابیت و حجم ${service.traffic} گیگابایت`}
                  ID={service.ID}
                  masterWorkflowID={paymentProps.workflowID}
                  operation={paymentProps.operation}
                  discountCodeStatus={
                    loyality
                      ? service.isActiveDiscountCode === "on" &&
                        loyality.useDiscountCodeStatus
                      : service.isActiveDiscountCode === "on"
                  }
                  loyalityDiscountID={loyality?.discountID}
                  loyalityDiscountPrice={loyality?.discountPrice}
                  disabled={false}
                  validityTime={parseInt(service.validityTime)}
                />
              </div>
            </div>

            {(index === 0 || index === 1 || index === 2) && opinionServices ? (
              <Tag color="blue" className="tag">
                {index === 0
                  ? "پیشنهاد اول"
                  : index === 1
                  ? "پیشنهاد دوم"
                  : "پیشنهاد سوم"}
              </Tag>
            ) : null}
          </div>
        </Badge.Ribbon>
        <Modal
          open={isOpenModal}
          onCancel={() => setIsOpenModal(false)}
          footer={false}
          closable
        >
          <Tabs defaultActiveKey="1" items={tabItems} />
        </Modal>
      </div>
    );

  return (
    <>
      <div className="packageCard">
        <p className="text-center fs-1 packageCard-title text-light fw-medium py-2 ">
          <span dir="ltr">
            {service.bandWidth / 1024}{" "}
            <label className="fs-6 fw-normal">Mb</label>
          </span>
          <label className="fw-light fw-medium fs-6 d-block">{`${parseInt(
            service.validityTime
          )} ماهه`}</label>
        </p>
        <div className="packageCard-details">
          <div className="text-center fs-8 mt-2">
            {service.serviceGroup.includes("-PM-") ? (
              <p className="packageTag">
                <strong className="fs-5">{service.traffic}</strong> گیگابایت{" "}
                <br /> ترافیک بین الملل ماهیانه
              </p>
            ) : (
              <p className="packageTag">
                <strong className="fs-5">{service.traffic}</strong> گیگابایت{" "}
                <br /> ترافیک بین الملل
              </p>
            )}

            {service.additionalServices === "supportLevel-B" ? (
              <p className="packageTag mt-1">پشتیبانی سطح B</p>
            ) : null}

            {service.additionalServices === "supportLevel-C" ? (
              <p className="packageTag mt-1">پشتیبانی سطح C</p>
            ) : null}

            <Button
              type="text"
              className="mt-1 fw-light "
              style={{ color: "#9E9E9E" }}
              onClick={() => setIsOpenModal(true)}
            >
              جزئیات
            </Button>
          </div>

          <p className="text-center fs-5 fw-bold py-2  ">
            {addComma(service.price.slice(0, -1))}{" "}
            <label className="fs-6">تومان</label>
          </p>

          <div className="px-2  pb-2">
            <PaymentModal
              price={service.price}
              payAmount={service.price}
              title={`سرویس ${parseInt(service.validityTime)} ماهه ${
                service.bandWidth / 1024
              } مگابیت با حجم ${service.traffic} گیگابایت`}
              ID={service.ID}
              masterWorkflowID={paymentProps.workflowID}
              operation={paymentProps.operation}
              discountCodeStatus={
                loyality
                  ? service.isActiveDiscountCode === "on" &&
                    loyality.useDiscountCodeStatus
                  : service.isActiveDiscountCode === "on"
              }
              loyalityDiscountID={loyality?.discountID}
              loyalityDiscountPrice={loyality?.discountPrice}
              disabled={false}
              validityTime={parseInt(service.validityTime)}
            />
          </div>
        </div>

        {(index === 0 || index === 1 || index === 2) && opinionServices ? (
          <Tag color="blue" className="tag">
            {index === 0
              ? "پیشنهاد اول"
              : index === 1
              ? "پیشنهاد دوم"
              : "پیشنهاد سوم"}
          </Tag>
        ) : null}
      </div>

      <Modal
        open={isOpenModal}
        onCancel={() => setIsOpenModal(false)}
        footer={false}
        closable
      >
        <Tabs defaultActiveKey="1" items={tabItems} />
      </Modal>
    </>
  );
}
