"use client";
import React, { useState } from "react";
import { Button, Form, Input, App } from "antd";
import { getSaleFactorReview } from "@/server/actions";
import FactorModal from "@/components/factorModal/factorModal";
import { useMutation } from "@tanstack/react-query";

const ShowFactor = () => {
  const [showFactorForm] = Form.useForm();
  const { message } = App.useApp();
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [orderNo, setOrderNo] = useState();
  const [factor, setFactor] = useState();

  const mutation = useMutation({
    mutationKey: ["saleFactorReview"],
    mutationFn: (values) => getSaleFactorReview(values),
    onSuccess: (data) => {
      if (data?.result) {
        setFactor(data.response);
        setIsOpenModal(true);
        showFactorForm.resetFields();
      } else {
        message.info(data.message, 6);
      }
    },
    onError: (error) => {
      console.error(error);
      message.error("عملیات با خطا مواجه شد", 6);
    },
  });

  const submitHandler = async (values) => {
    setOrderNo(values.intOrderNo);
    mutation.mutate(values);
  };

  return (
    <>
      <Form
        form={showFactorForm}
        onFinish={submitHandler}
        autoComplete="off"
        layout="vertical"
      >
        <Form.Item
          style={{ width: "100%" }}
          label="شماره سفارش"
          name="intOrderNo"
          rules={[
            {
              required: true,
              message: "لطفا شماره سفارش را وارد نمائید",
            },
          ]}
        >
          <Input />
        </Form.Item>

        <Button
          htmlType="submit"
          type="primary"
          size="middle"
          loading={mutation.isPending}
          className="myBtn d-block"
          style={{
            width: "12rem",
            margin: "0 auto",
          }}
        >
          ثبت درخواست
        </Button>
      </Form>
      <FactorModal
        isOpenModal={isOpenModal}
        factor={factor}
        orderNo={orderNo}
        setIsOpenModal={setIsOpenModal}
      />
    </>
  );
};

export default ShowFactor;
