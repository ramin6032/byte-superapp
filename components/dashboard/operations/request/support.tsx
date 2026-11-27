"use client";

import CustomerRequestForm from "./CustomerRequestForm";
import type { RequestProps } from "./requestConfig";

export default function Support(props: RequestProps = {}) {
  return <CustomerRequestForm {...props} kind="support" />;
}
