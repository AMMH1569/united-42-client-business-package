import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/account/favorites")({
  component: () => <div className="p-8">Favorites (WIP)</div>,
});
