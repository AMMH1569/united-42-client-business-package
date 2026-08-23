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
          {"'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''\n                                        \n                                            \n                                            For the code present, I get the error below.\n\nPlease think step-by-step in order to resolve it.\n```\nbrands is not defined\n\n{\n  \"timestamp\": 1787507733723,\n  \"error_type\": \"RUNTIME_ERROR\",\n  \"filename\": \"/\",\n  \"lineno\": 0,\n  \"colno\": 0,\n  \"stack\": \"ReferenceError: brands is not defined\\n    at Index (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/src/routes/index.tsx?t=1787507662186&tsr-split=component:603:16)\\n    at Object.react_stack_bottom_frame (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/react-dom_client.js?v=f9d91633:12864:12)\\n    at renderWithHooks (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/react-dom_client.js?v=f9d91633:4211:19)\\n    at updateFunctionComponent (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/react-dom_client.js?v=f9d91633:5567:16)\\n    at beginWork (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/react-dom_client.js?v=f9d91633:6138:20)\\n    at runWithFiberInDEV (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/react-dom_client.js?v=f9d91633:850:66)\\n    at performUnitOfWork (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/react-dom_client.js?v=f9d91633:8427:92)\\n    at workLoopSync (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/react-dom_client.js?v=f9d91633:8323:37)\\n    at renderRootSync (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/react-dom_client.js?v=f9d91633:8307:6)\\n    at performWorkOnRoot (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/react-dom_client.js?v=f9d91633:7992:27)\",\n  \"has_blank_screen\": true\n}\n```"}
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
