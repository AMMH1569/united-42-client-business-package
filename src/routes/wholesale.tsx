import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/wholesale")({
  beforeLoad: () => {
    throw redirect({
      to: "/shop",
      search: (prev: any) => ({ ...prev, mode: "wholesale" }),
    });
  },
});
