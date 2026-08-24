import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/")({
  beforeLoad: () => {
    throw redirect({
      to: "/admin/products", // Redirect to a primary management page since /admin has no index yet
    });
  },
  component: () => null,
});
