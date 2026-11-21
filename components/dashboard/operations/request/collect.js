"use client";
import React, { useState } from "react";
import { Button, Form, Input, Select, Spin, App } from "antd";
import { useQuery, useMutation } from "@tanstack/react-query";
import { isMobile, isMobileOnly } from "react-device-detect";
import {
  getAllAdslCollectLineReason,
  createOnlineCollectOrder,
} from "@/server/actions";

const Collect = () => {
  const { TextArea } = Input;
  const [collectForm] = Form.useForm();
  const { message } = App.useApp();
  const [descriptionRequiredStatus, setDescriptionRequiredStatus] =
    useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["collectReason"],
    queryFn: () => getAllAdslCollectLineReason(),
    staleTime: Infinity,
  });

  const mutation = useMutation({
    mutationKey: ["collectRequest"],
    mutationFn: (values) => createOnlineCollectOrder(values),
    onSuccess: (data) => {
      if (data?.result) {
        message.success(data.message, 6);
        collectForm.resetFields();
      } else {
        message.info(
          "در اجرای درخواست مشکلی پیش آمده یا قبلا این درخواست برای شما ثبت شده است",
          6
        );
      }
    },
    onError: (error) => {
      console.error(error);
      message.error("عملیات با خطا مواجه شد", 6);
    },
  });

  const subjects = data
    ? data.map((item, index) => ({
        key: index,
        value: item.reason,
        label: item.reason,
      }))
    : [];

  const submitHandler = async ({ description, subjectID }) => {
    mutation.mutate({
      collectLineReason: subjectID,
      collectLineDesc: description,
    });
  };

  return (
    <Spin spinning={isLoading} tip="لطفا صبر کنید">
      <Form
        form={collectForm}
        onFinish={submitHandler}
        autoComplete="off"
        layout="vertical"
        className="px-2"
      >
        <Form.Item
          style={{ width: "100%" }}
          label="علت جمع آوری"
          name="subjectID"
          rules={[
            {
              required: true,
              message: "فیلد علت جمع آوری اجباری میباشد",
            },
          ]}
        >
          <Select
            styles={{
              popup: { root: { direction: "rtl", textAlign: "right" } },
            }}
            placeholder="انتخاب کنید"
            options={subjects || []}
            onChange={(e) => setDescriptionRequiredStatus(e === "غیره")}
            size={isMobile ? "large" : "middle"}
          />
        </Form.Item>

        <Form.Item
          label="توضیحات"
          name="description"
          rules={[
            {
              required: descriptionRequiredStatus,
              message: "فیلد توضیحات اجباری میباشد",
            },
          ]}
          style={{ width: "100%" }}
        >
          <TextArea rows={5} placeholder="لطفا علت جمع آوری خود را شرح دهید" />
        </Form.Item>

        <Button
          htmlType="submit"
          type="primary"
          size={isMobile ? "large" : "middle"}
          loading={mutation.isPending}
          block={isMobileOnly ? true : false}
          className="d-block mx-auto"
          style={{
            minWidth: 250,
          }}
        >
          ثبت درخواست
        </Button>
      </Form>
    </Spin>
  );
};

export default Collect;
