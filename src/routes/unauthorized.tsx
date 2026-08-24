import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { ShieldAlert, Home, LogIn } from "lucide-react";

export const Route = createFileRoute("/unauthorized" as any)({
  component: UnauthorizedPage,
});

function UnauthorizedPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center">
      <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center mb-8">
        <ShieldAlert className="w-12 h-12 text-red-500" />
      </div>
      <h1 className="text-4xl font-serif mb-4">Access Restricted</h1>
      <p className="text-muted-foreground max-w-md mb-10 italic">
        You do not have the necessary permissions to view this collection. 
        This area is reserved for authorized personnel only.
      </p>
      <div className="flex flex-col sm:flex-row gap-4">
        <Button asChild className="gap-2">
          <Link to="/auth">
            <LogIn className="h-4 w-4" /> Sign In
          </Link>
        </Button>
        <Button variant="outline" asChild className="gap-2">
          <Link to="/">
            <Home className="h-4 w-4" /> Return Home
          </Link>
        </Button>
      </div>
    </div>
  );
}
