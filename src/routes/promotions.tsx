import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/promotions")({
  component: () => <div className="p-20 text-center">Promotions Page Coming Soon</div>,
});
