import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/cart")({
  component: () => <div className="p-20 text-center">Cart Page Coming Soon</div>,
});
