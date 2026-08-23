import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  component: () => <div className="p-20 text-center">About Page Coming Soon</div>,
});
