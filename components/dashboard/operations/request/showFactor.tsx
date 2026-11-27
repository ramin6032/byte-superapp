"use client";

import CustomerRequestForm from "./CustomerRequestForm";
import type { RequestProps } from "./requestConfig";

export default function ShowFactor(props: RequestProps = {}) {
  return <CustomerRequestForm {...props} kind="invoice" />;
}
