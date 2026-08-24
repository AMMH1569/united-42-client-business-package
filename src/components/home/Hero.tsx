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
        <p className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl">
          {`'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''
                                        
                                            
                                            For the code present, I get the error below.

Please think step-by-step in order to resolve it.
\`\`\`
Could not find a relationship between 'exchange_rates' and 'profiles' in the schema cache

{
  "timestamp": 1787552964354,
  "error_type": "RUNTIME_ERROR",
  "filename": "/admin/exchange-rates",
  "lineno": 0,
  "colno": 0,
  "stack": "Error: Could not find a relationship between 'exchange_rates' and 'profiles' in the schema cache\\n    at Object.deserialize (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/seroval-plugins-DV_6bM-S.js?v=a2b48eb2:433:10)\\n    at deserializePlugin (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/seroval.js?v=a2b48eb2:1293:74)\\n    at deserialize (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/seroval.js?v=a2b48eb2:1405:19)\\n    at assignProperty (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/seroval.js?v=a2b48eb2:1191:84)\\n    at deserializeProperties (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/seroval.js?v=a2b48eb2:1213:89)\\n    at deserializeObject (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/seroval.js?v=a2b48eb2:1218:2)\\n    at deserialize (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/seroval.js?v=a2b48eb2:1391:19)\\n    at deserializeTop (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/seroval.js?v=a2b48eb2:1423:10)\\n    at fromCrossJSON (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/seroval.js?v=a2b48eb2:2563:9)\\n    at getResponse (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/@tanstack/start-client-core/dist/esm/client-rpc/serverFnFetcher.js?v=a2b48eb2:168:14)",
  "has_blank_screen": true
}
\`\`\``}
        </p>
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