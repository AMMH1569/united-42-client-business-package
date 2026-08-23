import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/shop")({
  component: () => <div className="p-20 text-center">Shop Page Coming Soon</div>,
});
