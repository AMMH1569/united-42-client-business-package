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
        <div className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl italic whitespace-pre-wrap">
          '''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''
                                        
                                            
                                            fix this error: Lovable
# Error 1

Error: Could not find a relationship between 'orders' and 'profiles' in the schema cache
{"{"}
  "timestamp": 1787543131103,
  "error_type": "RUNTIME_ERROR",
  "filename": "http://localhost:8080/_serverFn/eyJmaWxlIjoiL3NyYy9saWIvbWFuYWdlbWVudC5mdW5jdGlvbnMudHM_dHNzLXNlcnZlcmZuLXNwbGl0IiwiZXhwb3J0IjoiZ2V0QWRtaW5PcmRlcnNfY3JlYXRlU2VydmVyRm5faGFuZGxlciJ9",
  "lineno": 0,
  "colno": 0,
  "stack": "Error: Could not find a relationship between 'orders' and 'profiles' in the schema cache\n    at Object.eval (/dev-server/src/lib/management.functions.ts:172:22)\n    at process.processTicksAndRejections (node:internal/process/task_queues:105:5)\n    at async server (/dev-server/node_modules/@tanstack/start-client-core/src/createServerFn.ts:944:24)\n    at async callNextMiddleware (/dev-server/node_modules/@tanstack/start-client-core/src/createServerFn.ts:322:24)\n    at async userNext (/dev-server/node_modules/@tanstack/start-client-core/src/createServerFn.ts:312:26)\n    at async callNextMiddleware (/dev-server/node_modules/@tanstack/start-client-core/src/createServerFn.ts:322:24)\n    at async userNext (/dev-server/node_modules/@tanstack/start-client-core/src/createServerFn.ts:312:26)\n    at async callNextMiddleware (/dev-server/node_modules/@tanstack/start-client-core/src/createServerFn.ts:322:24)\n    at async AsyncFunction.__executeServer (/dev-server/node_modules/@tanstack/start-client-core/src/createServerFn.ts:212:20)\n    at async eval (/dev-server/node_modules/@tanstack/start-server-core/src/server-functions-handler.ts:148:18)",
  "has_blank_screen": true
{"}"}

# Error 2

Could not find a relationship between 'orders' and 'profiles' in the schema cache
{"{"}
  "timestamp": 1787543131461,
  "error_type": "RUNTIME_ERROR",
  "filename": "/admin/dashboard",
  "lineno": 0,
  "colno": 0,
  "stack": "Error: Could not find a relationship between 'orders' and 'profiles' in the schema cache\n    at Object.deserialize (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/seroval-plugins-DV_6bM-S.js?v=c7e1bdcd:433:10)\n    at deserializePlugin (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/seroval.js?v=c7e1bdcd:1293:74)\n    at deserialize (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/seroval.js?v=c7e1bdcd:1405:19)\n    at assignProperty (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/seroval.js?v=c7e1bdcd:1191:84)\n    at deserializeProperties (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/seroval.js?v=c7e1bdcd:1213:89)\n    at deserializeObject (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/seroval.js?v=c7e1bdcd:1218:2)\n    at deserialize (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/seroval.js?v=c7e1bdcd:1391:19)\n    at deserializeTop (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/seroval.js?v=c7e1bdcd:1423:10)\n    at fromCrossJSON (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/.vite/deps/seroval.js?v=c7e1bdcd:2563:9)\n    at getResponse (https://a005041b-944e-4c98-bde6-142d56ec051b.lovableproject.com/node_modules/@tanstack/start-client-core/dist/esm/client-rpc/serverFnFetcher.js?v=c7e1bdcd:168:14)",
  "has_blank_screen": true
{"}"}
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