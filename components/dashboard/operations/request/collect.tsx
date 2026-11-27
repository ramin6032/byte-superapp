"use client";

import CustomerRequestForm from "./CustomerRequestForm";
import type { RequestProps } from "./requestConfig";

export default function Collect(props: RequestProps = {}) {
  return <CustomerRequestForm {...props} kind="collect" />;
}
