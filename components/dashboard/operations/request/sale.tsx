"use client";

import CustomerRequestForm from "./CustomerRequestForm";
import type { RequestProps } from "./requestConfig";

export default function Sale(props: RequestProps = {}) {
  return <CustomerRequestForm {...props} kind="sale" />;
}
