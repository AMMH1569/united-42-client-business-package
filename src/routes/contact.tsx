import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/contact")({
  component: () => <div className="p-20 text-center">Contact Page Coming Soon</div>,
});
