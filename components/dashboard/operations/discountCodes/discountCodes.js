import { useMemo } from "react";
import { isMobileOnly } from "react-device-detect";
import { addComma } from "@/lib/functions";
import { Spin, Empty, Flex } from "antd";
import { lang } from "@/lib/constants";
import { useQuery } from "@tanstack/react-query";
import { getActiveDiscountCode } from "@/server/actions";

const DiscountCodes = ({ discountCodes }) => {
  const discountCode = useQuery({
    queryKey: ["discountCodeList"],
    queryFn: () => getActiveDiscountCode(),
    staleTime: Infinity,
  });

  const discountCodeList = useMemo(() => {
    if (discountCodes) return discountCodes;
    if (discountCode.data?.result) return discountCode.data.response;
    return [];
  }, [discountCode.data, discountCodes]);

  const codesDetails = useMemo(() => {
    const style = {
      container: {
        borderRadius: "8px",
        boxShadow: "0 0 3px 1px #e0e0e0",
        width: "100%",
        maxWidth: "450px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        paddingLeft: "0",
        paddingRight: "0",
        textAlign: "center",
        margin: "10px auto",
      },
      discountCode: {
        borderRadius: "5px",
        padding: "4px 7px 0px 7px",
        fontSize: "12px",
        border: "1px solid #bdbdbd",
        marginTop: "5px",
        display: "inline-block",
      },
      discountCoponLeftElement: {
        display: "flex",
        padding: "5px 0",
        width: "100%",
        borderBottom: "1px solid #e0e0e0",
        fontSize: "12px",
      },
      discountCoponTopElement: {
        fontSize: "14px",
        padding: ".5rem 0rem 0 0",
        width: "100%",
      },
      maxMin: {
        display: "flex",
        flexDirection: isMobileOnly ? "column" : "row",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        padding: "3px 5px",
        textAlign: "center",
        width: "50%",
      },
      title: {
        fontSize: "12px",
        fontWeight: 500,
        padding: "5px 10px",
        borderRadius: "10px 10px 0 0",
        width: "100%",
      },
    };

    return discountCodeList?.map((discountCode, index) => {
      let expireDate =
        discountCode.expireDate == null ||
        discountCode.expireDate === "0000/00/00 00:00:00"
          ? "بدون محدودیت"
          : discountCode.expireDate.split(" ")[0];
      return (
        <div style={style.container} key={index}>
          <div style={style.title}>{discountCode.discountTitle}</div>
          {/* <div
            style={{
              ...style.discountCoponTopElement,
              borderTop: "1px solid #e0e0e0",
            }}
          >
            <div>
              تخفیف:{" "}
              {discountCode.discountPercent === "0" ? (
                <strong>
                  {`${addComma(discountCode.discountAmount / 10)} تومان`}
                </strong>
              ) : (
                <strong>{discountCode.discountPercent + " درصد"}</strong>
              )}
            </div>
          </div> */}
          {/* <div style={style.discountCode}>{discountCode.discountCode}</div> */}

          <div style={style.discountCoponLeftElement}>
            <div style={{ ...style.maxMin, borderLeft: "1px solid #bdbdbd" }}>
              <div style={{ marginLeft: "10px" }}>حداقل مبلغ خرید:</div>
              <div style={{ fontWeight: "700" }}>
                {discountCode.minPrice !== "0" || discountCode.minPrice !== ""
                  ? addComma(discountCode.minPrice / 10) + " تومان"
                  : "ندارد"}
              </div>
            </div>
            <div style={style.maxMin}>
              <div style={{ marginLeft: "10px" }}> حداکثر مبلغ تخفیف:</div>
              <div style={{ fontWeight: "700" }}>
                {discountCode.maxOffer !== "0" || discountCode.maxOffer !== ""
                  ? addComma(discountCode.maxOffer / 10) + " تومان"
                  : "ندارد"}
              </div>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              width: "100%",
              padding: "5px 10px",
            }}
          >
            <div style={{ fontSize: "12px" }}>
              {" "}
              قابل استفاده برای {discountCode.discountCodeForOrder}
            </div>
            <div style={{ fontSize: "14px" }}>
              انقضا: <strong>{expireDate}</strong>
            </div>
          </div>
        </div>
      );
    });
  }, [discountCodeList]);

  if (discountCode.isLoading) {
    return (
      <div className="loading-container">
        <Spin />
        <p className="p-3">دریافت اطلاعات...</p>
      </div>
    );
  }

  if (discountCodeList?.length)
    return (
      <Flex gap={5} vertical>
        {codesDetails}
      </Flex>
    );

  return (
    <div className="empty-container">
      <Empty
        image={Empty.PRESENTED_IMAGE_SIMPLE}
        description={lang.discountCode.emptyTitle}
      />

      <p className="text-secondary-emphasis">
        {lang.discountCode.emptyDescription}{" "}
      </p>
    </div>
  );
};

export default DiscountCodes;
