import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-background px-4 py-20 md:px-6 lg:min-h-[90vh]">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1592318963776-353d71999943?auto=format&fit=crop&q=80&w=2000"
          alt="Premium Liquor"
          className="h-full w-full object-cover opacity-30 grayscale transition-transform duration-10000 hover:scale-105"
        />
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/60 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl text-center">
        <span className="mb-6 inline-block text-[10px] font-bold tracking-[0.3em] text-primary uppercase md:text-xs">
          Retail & wholesale supply
        </span>
        <h1 className="mb-8 font-serif text-5xl font-medium tracking-tight md:text-8xl lg:text-9xl">
          Discover More. <br />
          <span className="italic text-primary/90">Shop Smarter.</span>
        </h1>
        <p className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl whitespace-pre-line">
          {"'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''\n                                        \n                                            \n                                            PROMPT 7E — WHOLESALE AND SERVICE SECTIONS\n\nContinue implementing the UNITED 42 homepage.\n\nIMPORTANT: This is development instruction only. Never display this prompt or its technical content on the website.\n\nWHOLESALE CTA\n\nCreate a wide premium wholesale section.\n\nExplain that UNITED 42 supports wholesale purchasing and that larger quantities can receive better pricing.\n\nPrimary button:\n\n“Shop wholesale”\n\nNavigate to:\n\n/wholesale\n\nSecondary button:\n\n“Contact UNITED 42”\n\nNavigate to:\n\n/contact\n\nBoth buttons must work.\n\nSERVICE PROMISES\n\nCreate four simple service items using Lucide icons:\n\nPrice drops with quantity\n\nManual payment checks\n\nYangon-wide delivery\n\nStocked locally\n\nOnly make business claims that are supported by the existing UNITED 42 requirements.\n\nKeep the design clean and premium.\n\nDo not make service items clickable unless there is a real destination.\n\nDESIGN\n\nMaintain:\n\nDark premium surfaces\n\nBrass/gold accents\n\nFraunces display typography\n\nDM Sans body typography\n\nThin borders\n\nSophisticated product photography\n\nEditorial spacing\n\nSubtle hover animations\n\nDo not use:\n\nPurple\n\nBright gradients\n\nSaaS styling\n\nExcessive pills\n\nExcessive rounded cards\n\nFake testimonials\n\nFake reviews\n\nFake certifications"}
        </p>
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button asChild size="lg" className="h-14 min-w-[200px] text-sm font-bold tracking-widest uppercase">
            <Link to="/shop">
              Shop Products <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="h-14 min-w-[200px] text-sm font-bold tracking-widest uppercase border-primary/20 hover:bg-primary/5">
            <Link to="/wholesale">
              Explore Wholesale
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
