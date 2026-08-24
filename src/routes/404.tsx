import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { Home, Search, AlertCircle, ShoppingBag } from "lucide-react";

export const Route = createFileRoute("/404" as any)({
  component: NotFoundPage,
});

function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center">
      <div className="w-24 h-24 bg-accent/10 rounded-full flex items-center justify-center mb-8">
        <AlertCircle className="w-12 h-12 text-accent" />
      </div>
      <h1 className="text-6xl font-serif mb-4">404</h1>
      <h2 className="text-2xl font-serif mb-6">Vintage Not Found</h2>
      <p className="text-muted-foreground max-w-md mb-10 italic">
        The collection you are looking for doesn't exist or has been moved to our private cellar.
      </p>
      <div className="flex flex-col sm:flex-row gap-4">
        <Button asChild className="gap-2">
          <Link to="/">
            <Home className="h-4 w-4" /> Return Home
          </Link>
        </Button>
        <Button variant="outline" asChild className="gap-2">
          <Link to="/shop">
            <ShoppingBag className="h-4 w-4" /> Browse Shop
          </Link>
        </Button>
      </div>
    </div>
  );
}
