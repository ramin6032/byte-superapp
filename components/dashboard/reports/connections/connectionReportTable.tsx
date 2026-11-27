"use client";

import { useMemo } from "react";
import { Table, type TableProps } from "antd";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { UserUsageReportResponse } from "@/actions/usageReport";
import { ReportEmpty } from "../ReportFeedback";
import { formatReportNumber, reportDateTime } from "../reportUtils";
import { groupConnections, type Connection, type ConnectionDetail, type ConnectionUsageType } from "./connectionReportData";

const columns: TableProps<Connection>["columns"] = [
  {
    title: "بازه اتصال",
    key: "connectionTime",
    render: (_, record) => (
      <div className="flex flex-col gap-1 whitespace-nowrap">
        <div className="flex items-center gap-1">
          <ChevronLeft size={16} className="text-green-600" aria-hidden />
          <span dir="ltr">{reportDateTime(record.loginTime)}</span>
        </div>
        <div className="flex items-center gap-1">
          <ChevronRight size={16} className="text-red-500" aria-hidden />
          <span dir="ltr">{reportDateTime(record.logoutTime)}</span>
        </div>
      </div>
    ),
  },
  {
    title: "زمان اتصال",
    key: "duration",
    align: "center",
    render: (_, record) => <span dir="ltr">{record.hour}:{String(record.minute).padStart(2, "0")}</span>,
    sorter: (a, b) => (a.hour * 60 + a.minute) - (b.hour * 60 + b.minute),
  },
  {
    title: "مصرف کاربر (MB)",
    dataIndex: "userUsed",
    align: "center",
    render: (value: number) => formatReportNumber(value),
    sorter: (a, b) => a.userUsed - b.userUsed,
  },
  {
    title: "ترافیک کسرشده (MB)",
    dataIndex: "creditUsed",
    align: "center",
    render: (value: number) => formatReportNumber(value),
    sorter: (a, b) => a.creditUsed - b.creditUsed,
  },
];

type ConnectionUsageRow = ConnectionDetail[ConnectionUsageType] & {
  key: ConnectionUsageType;
  useType: string;
};

const detailColumns: TableProps<ConnectionUsageRow>["columns"] = [
  { title: "نوع استفاده", dataIndex: "useType", align: "center" },
  { title: "مصرف شده (MB)", dataIndex: "totlaCreditUserUsed", align: "center", render: (value: number) => formatReportNumber(value) },
  { title: "کسر از ترافیک (MB)", dataIndex: "totlaCreditUsed", align: "center", render: (value: number) => formatReportNumber(value) },
  { title: "دانلود (MB)", dataIndex: "totalByteIn", align: "center", render: (value: number) => formatReportNumber(value) },
  { title: "آپلود (MB)", dataIndex: "totalByteOut", align: "center", render: (value: number) => formatReportNumber(value) },
];

const detailCategories: { key: ConnectionUsageType; title: string }[] = [
  { title: "اینترانت", key: "intranet" },
  { title: "بین‌الملل", key: "international" },
];

function detailRows(detail: ConnectionDetail): ConnectionUsageRow[] {
  return detailCategories
    .filter(({ key }) => detail[key].totlaCreditUsed > 0)
    .map(({ key, title }) => ({ key, useType: title, ...detail[key] }));
}

export default function ConnectionReportTable({ data }: { data: UserUsageReportResponse[] }) {
  const connections = useMemo(() => groupConnections(data), [data]);
  if (!connections.length) return <ReportEmpty />;

  const totalUserUsed = connections.reduce((total, row) => total + row.userUsed, 0);
  const totalCreditUsed = connections.reduce((total, row) => total + row.creditUsed, 0);

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap justify-around gap-3 rounded-xl bg-[#F3F7FE] p-3 text-sm">
        <p>حجم مصرفی شما: <b dir="ltr">{formatReportNumber(totalUserUsed / 1024, 2)} GB</b></p>
        <p>ترافیک کسرشده: <b dir="ltr">{formatReportNumber(totalCreditUsed / 1024, 2)} GB</b></p>
      </div>
      <Table<Connection>
        size="small"
        bordered
        rowKey="key"
        pagination={{ hideOnSinglePage: true, pageSize: 10, showSizeChanger: false }}
        showSorterTooltip={false}
        scroll={{ x: "max-content" }}
        columns={columns}
        dataSource={connections}
        expandable={{
          rowExpandable: (record) => detailRows(record.details[0]).length > 0,
          expandedRowRender: (record) => {
            const rows = detailRows(record.details[0]);
            if (!rows.length) return null;
            return (
              <Table<ConnectionUsageRow>
                size="small"
                bordered
                rowKey="key"
                pagination={false}
                columns={detailColumns}
                dataSource={rows}
                scroll={{ x: "max-content" }}
              />
            );
          },
        }}
      />
    </div>
  );
}
