import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/account/addresses")({
  component: () => <div className="p-8">Addresses (WIP)</div>,
});
