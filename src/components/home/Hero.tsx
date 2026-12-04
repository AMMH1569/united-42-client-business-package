import { Link } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck, Truck, Boxes } from "lucide-react";
import { Button } from "@/components/ui/button";

const trustPoints = [
  { icon: ShieldCheck, label: "Manually verified payments" },
  { icon: Truck, label: "Yangon-wide delivery" },
  { icon: Boxes, label: "Retail & wholesale tiers" },
];

export function Hero() {
  return (
    <section className="relative flex min-h-[560px] items-center justify-center overflow-hidden bg-background px-4 py-20 md:min-h-[620px] md:px-6">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="premium-bg-container !relative !inset-auto !z-0 !h-full !w-full">
          <div className="premium-bg-layer" />
          <div className="premium-bg-waves" />
          <div className="premium-bg-particles" />
          <div className="premium-bg-vignette" />
        </div>
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/30 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-3xl text-center">
        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/8 px-4 py-1.5 text-[10px] font-bold tracking-[0.28em] text-primary uppercase">
          Retail &amp; wholesale supply
        </span>

        <h1 className="mb-6 font-serif text-4xl font-medium tracking-tight text-balance sm:text-6xl md:text-7xl">
          <span className="sr-only">
            UNITED 42 — Premium International Liquor Merchant in Myanmar.{" "}
          </span>
          <span aria-hidden="true">Discover More.</span>{" "}
          <span className="block italic text-primary/90">Shop Smarter.</span>
        </h1>

        <p className="mx-auto mb-9 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
          UNITED 42 supplies spirits, wine, beer, tobacco and bar essentials to households, shops
          and venues across Myanmar — with one transparent tier table everyone can see, whether you
          buy one bottle or twenty cases.
        </p>

        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button
            asChild
            size="lg"
            className="h-13 min-w-[210px] text-xs font-bold tracking-[0.15em] uppercase"
          >
            <Link to="/shop" search={{}}>
              Shop Products <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-13 min-w-[210px] border-border/70 bg-card/40 text-xs font-bold tracking-[0.15em] uppercase backdrop-blur-sm hover:border-primary/40 hover:bg-primary/5"
          >
            <Link to="/wholesale">Explore Wholesale</Link>
          </Button>
        </div>

        <ul className="mx-auto mt-12 flex max-w-2xl flex-wrap items-center justify-center gap-x-8 gap-y-3">
          {trustPoints.map((point) => (
            <li
              key={point.label}
              className="flex items-center gap-2 text-[11px] font-medium tracking-wide text-muted-foreground/90 uppercase"
            >
              <point.icon className="h-3.5 w-3.5 text-primary/80" />
              {point.label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
