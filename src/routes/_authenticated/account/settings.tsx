import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/account/settings")({
  component: () => <div className="p-8">Settings (WIP)</div>,
});
