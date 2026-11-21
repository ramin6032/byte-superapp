"use client";

import { useQuery } from "@tanstack/react-query";
import { getAllCallSubject } from "@/actions/callSubjectsAction";

export function useAllCallSubjects(serviceType: string, unit: number) {
  return useQuery({
    queryKey: ["allCallSubjects", serviceType, unit],
    queryFn: () => getAllCallSubject(serviceType, unit),
    enabled: Boolean(serviceType) && Number.isSafeInteger(unit) && unit > 0,
  });
}
