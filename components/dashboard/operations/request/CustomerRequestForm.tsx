"use client";

import { Alert, App, Button, Form, Input, Select } from "antd";
import { useAllCallSubjects } from "@/hooks/useAllCallSubjects";
import { useCreateCustomerTicketRequest } from "@/hooks/useCreateCustomerTicketRequest";
import { OperationError, OperationLoading } from "../OperationFeedback";
import { useOperationUser } from "../useOperationUser";
import {
  buildRequestPayload,
  requestConfig,
  type RequestKind,
  type RequestProps,
  type RequestValues,
} from "./requestConfig";

export default function CustomerRequestForm({
  kind,
  user: providedUser,
}: RequestProps & { kind: RequestKind }) {
  const [form] = Form.useForm<RequestValues>();
  const { message } = App.useApp();
  const {
    user,
    username,
    isLoading,
    error: userError,
  } = useOperationUser(providedUser);
  const config = requestConfig[kind];
  const subjects = useAllCallSubjects(user?.serviceType ?? "", config.unit);
  const mutation = useCreateCustomerTicketRequest();
  const options = (subjects.data?.ok ? (subjects.data.data ?? []) : []).map(
    (subject) => ({
      value: String(subject.ID),
      label: subject.callSubject,
    }),
  );
  const error =
    subjects.error?.message ||
    (subjects.data && !subjects.data.ok ? subjects.data.message : "");
  const hasIdentity = Boolean(user?.intUserID && username && user?.serviceType);

  async function submit(values: RequestValues) {
    if (!user || !hasIdentity || mutation.isPending) return;
    if (!options.some((option) => option.value === values.subjectID)) {
      void message.warning("لطفا عنوان درخواست را از فهرست انتخاب کنید.");
      return;
    }
    try {
      await mutation.submit(buildRequestPayload(kind, user, username, values));
      form.resetFields();
      void message.success("درخواست شما با موفقیت ثبت شد.", 6);
    } catch (error) {
      void message.error(
        error instanceof Error ? error.message : "ثبت درخواست با خطا مواجه شد.",
        6,
      );
    }
  }

  if (!user && isLoading) return <OperationLoading />;
  if (!hasIdentity)
    return (
      <OperationError
        message={userError || "اطلاعات اشتراک برای ثبت درخواست در دسترس نیست."}
      />
    );
  if (subjects.isPending) return <OperationLoading />;
  if (error)
    return (
      <OperationError
        message={error}
        onRetry={() => {
          void subjects.refetch();
        }}
      />
    );
  if (!options.length) {
    return (
      <Alert
        type="info"
        showIcon
        description="در حال حاضر عنوانی برای ثبت درخواست در دسترس نیست."
        action={
          <Button
            size="small"
            onClick={() => {
              void subjects.refetch();
            }}
          >
            تلاش مجدد
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-3" dir="rtl">
      {config.hint && (
        <p className="text-xs leading-6 text-slate-500">{config.hint}</p>
      )}
      <Form<RequestValues>
        form={form}
        layout="vertical"
        autoComplete="off"
        onFinish={submit}
        disabled={mutation.isPending}
        onValuesChange={() => {
          if (mutation.isError) mutation.reset();
        }}
      >
        <Form.Item
          name="subjectID"
          label="عنوان درخواست"
          rules={[{ required: true, message: "عنوان درخواست را انتخاب کنید." }]}
        >
          <Select
            options={options}
            placeholder="انتخاب کنید"
            showSearch={{ optionFilterProp: "label" }}
            className="w-full"
          />
        </Form.Item>
        {kind === "invoice" && (
          <Form.Item
            name="orderNo"
            label="شماره سفارش"
            rules={[
              {
                required: true,
                whitespace: true,
                message: "شماره سفارش را وارد کنید.",
              },
            ]}
          >
            <Input placeholder="شماره سفارش" />
          </Form.Item>
        )}
        <Form.Item
          name="description"
          label={config.descriptionLabel}
          rules={[
            {
              required: kind !== "invoice",
              whitespace: true,
              message: "توضیحات درخواست را وارد کنید.",
            },
          ]}
        >
          <Input.TextArea rows={4} placeholder={config.placeholder} />
        </Form.Item>
        <Button
          htmlType="submit"
          type="primary"
          block
          loading={mutation.isPending}
        >
          ثبت درخواست
        </Button>
      </Form>
    </div>
  );
}
