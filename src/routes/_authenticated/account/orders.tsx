import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/account/orders")({
  component: () => <div className="container mx-auto px-4 py-32">Orders Page (WIP)</div>,
});
