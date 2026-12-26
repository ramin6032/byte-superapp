import { addComma } from "@/lib/functions";
import { Badge, Divider, Typography } from "antd";
import PaymentModal from "../../paymentModal/paymentModal";

export default function MobilePackageShow({ loyality, traffic, paymentProps }) {
  if (traffic.showPrice || loyality.discountPercent)
    //نمایش بسته های تخفیف دار
    return (
      <PaymentModal
        price={traffic.extraGigPriceAmount}
        payAmount={loyality?.priceAfterDiscount || traffic.extraGigPriceAmount}
        title={traffic.extraGigTitle}
        ID={traffic.ID}
        masterWorkflowID={paymentProps.workflowID}
        operation={paymentProps.operation}
        discountCodeStatus={
          loyality.discountPercent
            ? traffic.isActiveDiscountCode === "on" &&
              loyality.useDiscountCodeStatus
            : traffic.isActiveDiscountCode === "on"
        }
        loyalityDiscountID={loyality?.discountID}
        loyalityDiscountPrice={
          parseInt(traffic.extraGigPriceAmount) -
          parseInt(loyality?.priceAfterDiscount)
        }
        disabled={traffic.packageLimitation}
        limitation={traffic.packageLimitation}
      >
        <Badge.Ribbon
          text={
            traffic.showPrice ? "تخفیف" : `${loyality.discountPercent}% تخفیف`
          }
          color="cyan"
          key={traffic.ID}
        >
          <div className="phone-packageCard">
            <div className="flex-fill d-flex flex-column p-2 ps-3 lh-md">
              <p className="phone-package-title">
                <strong className="fs-5 ">{traffic.extraGigAmount}</strong>{" "}
                گیگابایت ترافیک بین الملل
              </p>
              <Divider className="my-1" />
              <div className="fs-6 fw-medium d-flex justify-content-between">
                <span className="">
                  {loyality.priceAfterDiscount
                    ? addComma(
                        loyality.priceAfterDiscount.toString().slice(0, -1)
                      )
                    : addComma(traffic.extraGigPriceAmount.slice(0, -1))}{" "}
                  <small className="fw-light fs-7">تومان</small>
                  <Typography.Text
                    delete
                    type="secondary"
                    className="text-center fs-7  py-2 me-2"
                  >
                    {loyality.discountPercent
                      ? addComma(traffic.extraGigPriceAmount.slice(0, -1))
                      : addComma(traffic.showPrice.slice(0, -1))}
                  </Typography.Text>
                </span>
              </div>
            </div>
          </div>
        </Badge.Ribbon>
      </PaymentModal>
    );
  return (
    <PaymentModal
      price={traffic.extraGigPriceAmount}
      payAmount={loyality?.priceAfterDiscount || traffic.extraGigPriceAmount}
      title={traffic.extraGigTitle + " بین الملل"}
      ID={traffic.ID}
      masterWorkflowID={paymentProps.workflowID}
      operation={paymentProps.operation}
      discountCodeStatus={traffic.isActiveDiscountCode === "on"}
      loyalityDiscountID={loyality?.discountID}
      loyalityDiscountPrice={loyality?.discountPrice}
      disabled={traffic.packageLimitation}
      limitation={traffic.packageLimitation}
    >
      <div className="phone-packageCard " key={traffic.ID}>
        <div className="flex-fill d-flex flex-column p-2 ps-3 lh-md">
          <p className="phone-package-title">
            <strong>{traffic.extraGigAmount}</strong> گیگابایت ترافیک بین الملل
          </p>
          <Divider className="my-1" />
          <div className="fs-6 fw-medium d-flex justify-content-between">
            <span className="">
              {addComma(traffic.extraGigPriceAmount.slice(0, -1))}{" "}
              <small className="fw-light fs-7">تومان</small>
            </span>
          </div>
        </div>
      </div>
    </PaymentModal>
  );
}
