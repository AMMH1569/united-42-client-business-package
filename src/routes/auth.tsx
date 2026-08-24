import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/auth")({
  component: AuthPage,
});

function AuthPage() {
  return (
    <div className="container flex items-center justify-center min-h-[80vh] py-12">
      <div className="text-center">
        <h2 className="text-3xl font-serif">Dashboard Preview</h2>
        <p className="mt-4 text-muted-foreground">
          Authentication interface is temporarily unavailable.
        </p>
      </div>
    </div>
  );
}
