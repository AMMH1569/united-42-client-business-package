import { createFileRoute } from '@tanstack/react-router'
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/account/orders/$orderId")({
  component: () => <div className="p-8">Order Details (WIP)</div>,
});
