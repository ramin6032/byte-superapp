"use client";
import { useEffect } from "react";
import { Button, Form, Input, Select, Spin, App } from "antd";
import { saleUnitKey, saleRequestKey } from "@/lib/constants";
import { useQuery, useMutation } from "@tanstack/react-query";
import { isMobile, isMobileOnly } from "react-device-detect";
import {
  getAllCallSubject,
  createCustomerTicketRequest,
} from "@/server/actions";

const Sale = () => {
  const { TextArea } = Input;
  const [supportForm] = Form.useForm();
  const { message } = App.useApp();

  const { data, isLoading } = useQuery({
    queryKey: ["saleSubjects"],
    queryFn: () => getAllCallSubject({ unit: saleUnitKey }),
    staleTime: Infinity,
  });

  const mutation = useMutation({
    mutationKey: ["createSaleRequest"],
    mutationFn: (values) => createCustomerTicketRequest(values),
    onSuccess: (data) => {
      if (data.result) {
        message.success(data.message, 6);
        supportForm.resetFields();
      } else {
        message.warning(data.message, 6);
      }
    },
    onError: () => {
      console.error(error);
      message.error("عملیات با خطا مواجه شد", 3000);
    },
  });

  const subjects = data
    ? data.map((item) => ({
        key: item.ID,
        value: item.ID,
        label: item.callSubject,
      }))
    : [];

  useEffect(() => {
    if (!isLoading) {
      supportForm.setFieldValue("subjectID", undefined);
    }
  }, [isLoading, supportForm]);

  const submitHandler = ({ description, subjectID }) => {
    mutation.mutate({
      problemreviewResultdetails: description,
      callSubject: subjectID,
      departmentID: saleRequestKey,
      email: "",
    });
  };

  return (
    <Spin spinning={isLoading} tip="لطفا صبر کنید">
      <Form
        form={supportForm}
        onFinish={submitHandler}
        autoComplete="off"
        layout="vertical"
        className="px-2"
      >
        <Form.Item
          style={{ width: "100%" }}
          label="عنوان درخواست"
          name="subjectID"
          rules={[
            {
              required: true,
              message: "فیلد عنوان درخواست اجباری میباشد",
            },
          ]}
        >
          <Select
            styles={{
              popup: { root: { direction: "rtl", textAlign: "right" } },
            }}
            placeholder="انتخاب کنید"
            options={subjects}
            size={isMobile ? "large" : "middle"}
            filterSort={(a, b) => a.key - b.key}
          />
        </Form.Item>

        <Form.Item
          label="توضیحات"
          name="description"
          rules={[
            {
              required: true,
              message: "فیلد توضیحات اجباری میباشد",
            },
          ]}
          style={{ width: "100%" }}
        >
          <TextArea rows={5} placeholder="لطفا مشکل خود را شرح دهید" />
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

export default Sale;
