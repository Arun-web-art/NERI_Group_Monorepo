"use client";

import { useMutation } from "@tanstack/react-query";
import { subscribeLead } from "@/services/leads-service";

export function useSubscribeLead() {
  return useMutation({
    mutationFn: subscribeLead,
  });
}
