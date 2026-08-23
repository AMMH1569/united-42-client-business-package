import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/account")({
  component: () => <div className="p-20 text-center">Account Page Coming Soon</div>,
});
