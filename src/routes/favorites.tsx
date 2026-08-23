import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/favorites")({
  component: () => <div className="p-20 text-center">Favorites Page Coming Soon</div>,
});
