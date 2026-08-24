import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-background px-4 py-20 md:px-6 lg:min-h-[90vh]">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="premium-bg-container !relative !inset-auto !h-full !w-full !z-0">
          <div className="premium-bg-layer" />
          <div className="premium-bg-waves" />
          <div className="premium-bg-particles" />
          <div className="premium-bg-vignette" />
        </div>
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/20 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl text-center">
        <span className="mb-6 inline-block text-[10px] font-bold tracking-[0.3em] text-primary uppercase md:text-xs">
          Retail & wholesale supply
        </span>
        <h1 className="mb-8 font-serif text-5xl font-medium tracking-tight md:text-8xl lg:text-9xl">
          Discover More. <br />
          <span className="italic text-primary/90">Shop Smarter.</span>
        </h1>
        <div className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl whitespace-pre-wrap text-left bg-black/50 p-6 rounded-lg border border-white/10 font-mono text-sm overflow-auto max-h-[400px]">
{"'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''\n\n[Project Overview]\n\nFix ONLY the TypeScript build error in src/components/home/Hero.tsx.\n\nCurrent build error:\n\nsrc/components/home/Hero.tsx(290,53): error TS1381: Unexpected token. Did you mean `}` or `&rbrace;`?\n\nThe application currently fails to build because Hero.tsx contains invalid JSX/TypeScript syntax.\n\n[User Roles & Permissions]\n\nNo user-facing functionality should be changed.\n\n[Page Structure & Core Features]\n\nDo NOT redesign or modify the Hero section.\n\nOnly repair the syntax that is preventing the application from compiling.\n\nInspect the code around:\n\nsrc/components/home/Hero.tsx\n\nline 290\n\nFind the malformed JSX/TypeScript expression, unmatched brace, invalid JSX text, or incorrectly escaped character causing TS1381.\n\nRestore valid JSX/TypeScript syntax while preserving the Hero section's existing intended content and structure.\n\n[Technical Constraints & Edge Cases]\n\nIMPORTANT:\n\n- Do NOT rewrite Hero.tsx.\n\n- Do NOT add new content to Hero.tsx.\n\n- Do NOT add debugging instructions to Hero.tsx.\n\n- Do NOT change the Hero design.\n\n- Do NOT change Hero text unless required to repair the syntax error.\n\n- Do NOT modify checkout.\n\n- Do NOT modify cart functionality.\n\n- Do NOT modify pricing.\n\n- Do NOT modify exchange rates.\n\n- Do NOT modify Supabase.\n\n- Do NOT modify RLS policies.\n\n- Do NOT modify authentication.\n\n- Do NOT modify unrelated files.\n\nMake the smallest possible syntax correction.\n\nAfter the correction, run the project's TypeScript/build check.\n\n[Design & Layout Direction]\n\nThe Hero section must look and behave exactly as it did before this build error.\n\nNo visual changes are requested.\n\n[Backend Connectors]\n\nNo backend changes are required.\n\nDo not touch Supabase, database, authentication, RLS, or server functions.\n\n[Verification]\n\nVerify that:\n\n1. src/components/home/Hero.tsx compiles successfully.\n\n2. TS1381 is resolved.\n\n3. The application build succeeds.\n\n4. The Hero section has no intentional visual changes.\n\n5. The Customer Information checkout fix remains intact.\n\n6. The cart pricing fix remains intact.\n\nReport the exact line and syntax issue that caused TS1381 and the minimal correction made.\n\nDo NOT make any other changes."
        </div>
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button asChild size="lg" className="h-14 min-w-[200px] text-sm font-bold tracking-widest uppercase">
            <Link to="/shop" search={{}}>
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