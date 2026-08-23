import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/account/profile")({
  component: () => <div className="p-8">Profile Management (WIP)</div>,
});
