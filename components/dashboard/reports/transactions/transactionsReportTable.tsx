"use client";

import { Table, type TableProps } from "antd";
import type { TransactionReportItem } from "@/actions/transactionReport";
import { ReportEmpty } from "../ReportFeedback";
import { formatReportNumber, reportDateTime } from "../reportUtils";

const columns: TableProps<TransactionReportItem>["columns"] = [
  {
    title: "تاریخ سفارش",
    dataIndex: "orderDate",
    render: (value: string) => <span className="whitespace-nowrap" dir="ltr">{reportDateTime(value)}</span>,
  },
  { title: "شماره سفارش", dataIndex: "orderNo", align: "center" },
  {
    title: "مبلغ سفارش (ریال)",
    dataIndex: "paymentAmount",
    align: "center",
    render: (value: string) => formatReportNumber(value, 0),
  },
  { title: "نوع سفارش", dataIndex: "workflowName" },
];

export default function TransactionReportTable({ data }: { data: TransactionReportItem[] }) {
  if (!data.length) return <ReportEmpty />;

  return (
    <Table<TransactionReportItem>
      size="small"
      bordered
      rowKey={(record) => `${record.orderNo}-${record.orderDate}`}
      pagination={{ hideOnSinglePage: true, pageSize: 10, showSizeChanger: false }}
      scroll={{ x: "max-content" }}
      columns={columns}
      dataSource={data}
    />
  );
}
