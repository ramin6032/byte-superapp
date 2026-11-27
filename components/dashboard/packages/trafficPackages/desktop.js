import { addComma } from "@/lib/functions";
import { Badge } from "antd";
import PaymentModal from "../../paymentModal/paymentModal";

export default function DesktopPackageShow({
  loyality,
  traffic,
  paymentProps,
}) {
  if (traffic.showPrice || loyality.discountPercent)
    //for show discount
    return (
      <Badge.Ribbon
        text={
          traffic.showPrice ? "تخفیف" : `${loyality.discountPercent}% تخفیف`
        }
        color="cyan"
      >
        <div className="packageCard" key={traffic.ID}>
          <p className="text-center fs-2 packageCard-title text-light fw-medium py-3">
            {traffic.extraGigAmount}{" "}
            <label className="fs-6 fw-normal">گیگابایت</label>
            <label className="fw-light fs-6 d-block">ترافیک بین الملل</label>
          </p>
          <div className="packageCard-details">
            <div className="text-center fs-8 mt-2">
              <p className="packageTag mt-1" style={{ lineHeight: "30px" }}>
                قابل انتقال به دوره بعد
              </p>
            </div>
            <p className="pt-3 fs-6 fw-light text-decoration-line-through me-2 text-black-50">
              {loyality.discountPercent
                ? `${addComma(traffic.extraGigPriceAmount.slice(0, -1))} تومان`
                : `${addComma(traffic.showPrice.slice(0, -1))} تومان`}
            </p>
            <p className="text-center fs-4 fw-medium py-3 ">
              {addComma(loyality.priceAfterDiscount.toString().slice(0, -1))}
              <label className="fs-6">تومان</label>
            </p>

            <div className="px-2 pb-2">
              <PaymentModal
                price={traffic.extraGigPriceAmount}
                payAmount={
                  loyality?.priceAfterDiscount || traffic.extraGigPriceAmount
                }
                title={traffic.extraGigTitle + "بین الملل"}
                ID={traffic.ID}
                masterWorkflowID={paymentProps.workflowID}
                operation={paymentProps.operation}
                discountCodeStatus={
                  traffic.isActiveDiscountCode === "on" &&
                  loyality.useDiscountCodeStatus
                }
                loyalityDiscountID={loyality?.discountID}
                loyalityDiscountPrice={loyality?.discountPrice}
                disabled={traffic.packageLimitation}
                limitation={traffic.packageLimitation}
              />
            </div>
          </div>
        </div>
      </Badge.Ribbon>
    );

  return (
    <div className="packageCard" key={traffic.ID}>
      <p className="text-center fs-2 packageCard-title text-light fw-medium py-3">
        {traffic.extraGigAmount}{" "}
        <label className="fs-6 fw-normal">گیگابایت</label>
        <label className="fw-light fs-6 d-block">ترافیک بین الملل</label>
      </p>
      <div className="packageCard-details">
        <div className="text-center fs-8 mt-2">
          <p className="packageTag mt-1" style={{ lineHeight: "30px" }}>
            قابل انتقال به دوره بعد
          </p>
        </div>
        <p className="text-center fs-4 fw-medium pb-3 pt-4  ">
          {addComma(traffic.extraGigPriceAmount.slice(0, -1))}{" "}
          <label className="fs-6">تومان</label>
        </p>
        <div className="px-2 pb-2">
          <PaymentModal
            price={traffic.extraGigPriceAmount}
            payAmount={traffic.extraGigPriceAmount}
            title={traffic.extraGigTitle}
            ID={traffic.ID}
            masterWorkflowID={paymentProps.workflowID}
            operation={paymentProps.operation}
            discountCodeStatus={traffic.isActiveDiscountCode === "on"}
            disabled={traffic.packageLimitation}
            limitation={traffic.packageLimitation}
          />
        </div>
      </div>
    </div>
  );
}
