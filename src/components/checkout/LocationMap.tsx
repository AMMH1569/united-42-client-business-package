import { lazy, Suspense } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";

const LocationMapClient = lazy(() => import("./LocationMapClient"));

interface Props {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
}

function Fallback() {
  return (
    <div className="h-full w-full flex items-center justify-center bg-background/50">
      <Loader2 className="h-6 w-6 animate-spin text-accent" />
    </div>
  );
}

export function LocationMap(props: Props) {
  return (
    <div className="w-full aspect-video rounded-xl border border-border/50 overflow-hidden">
      <ClientOnly fallback={<Fallback />}>
        <Suspense fallback={<Fallback />}>
          <LocationMapClient {...props} />
        </Suspense>
      </ClientOnly>
    </div>
  );
}
