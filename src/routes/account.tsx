import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/account")({
  beforeLoad: ({ context }: any) => {
    // Basic client-side gate for the route.
    // The actual data fetching is protected by requireSupabaseAuth in server functions.
    // In a real app, you'd check context.supabase.auth.getSession() here.
  },
  component: () => (
    <div className="container mx-auto px-4 py-20 min-h-[60vh]">
      <div className="max-w-4xl mx-auto space-y-12">
        <header className="space-y-4">
          <h1 className="text-4xl font-serif text-accent">'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''

                                            For the code present, I get the error below.

Please think step-by-step in order to resolve it.
```
build failed with exit status 1: stderr:
tanstack/start-plugin-core/dist/esm/vite/plugin.js:113:8)
    at async Object.buildApp (file:///dev-server/node_modules/vite/dist/node/chunks/node.js:33475:6)
    at async CAC.<anonymous> (file:///dev-server/node_modules/vite/dist/node/cli.js:776:3) {
  errors: [Getter/Setter]
}
error: script "build:dev" exited with code 1

stdout:
s    0.21 kB │ gzip:   0.19 kB
dist/client/assets/promotions-BshILr_3.js    0.21 kB │ gzip:   0.19 kB
dist/client/assets/account-Djmm3Y3l.js       3.15 kB │ gzip:   0.75 kB
dist/client/assets/routes-BA3dagvv.js       17.98 kB │ gzip:   5.40 kB
dist/client/assets/index-C3d-YTUn.js       681.22 kB │ gzip: 206.72 kB

Earlier non-fatal step failure:
eck failed with exit status 2: src/integrations/supabase/auth-middleware.ts(4,30): error TS2307: Cannot find module '@supabase/supabase-js' or its corresponding type declarations.
src/integrations/supabase/client.server.ts(5,30): error TS2307: Cannot find module '@supabase/supabase-js' or its corresponding type declarations.
src/integrations/supabase/client.ts(2,30): error TS2307: Cannot find module '@supabase/supabase-js' or its corresponding type declarations.

If these errors do not contain enough detail to identify the fix, run lovable build diagnostics br_797c7f2b-ad8b-4d13-8cdf-8834b8fab295 --json with code--exec.
```</h1>
          <p className="text-muted-foreground font-sans">
            Manage your profile, addresses, and track your orders.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <aside className="space-y-2">
            <nav className="flex flex-col space-y-1">
              <button className="text-left px-4 py-2 bg-accent/10 text-accent rounded-md font-sans">Profile Details</button>
              <button className="text-left px-4 py-2 hover:bg-accent/5 rounded-md font-sans">Order History</button>
              <button className="text-left px-4 py-2 hover:bg-accent/5 rounded-md font-sans">Saved Addresses</button>
              <button className="text-left px-4 py-2 hover:bg-accent/5 rounded-md font-sans text-destructive">Logout</button>
            </nav>
          </aside>

          <main className="md:col-span-2 space-y-8">
            <section className="p-6 border border-border rounded-lg bg-card/50">
              <h2 className="text-xl font-serif mb-6">Profile Information</h2>
              <div className="space-y-4 font-sans">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs uppercase tracking-wider text-muted-foreground">Full Name</label>
                    <p className="border-b border-border py-2">Loading...</p>
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-wider text-muted-foreground">Email Address</label>
                    <p className="border-b border-border py-2">Loading...</p>
                  </div>
                </div>
              </div>
            </section>
          </main>
        </div>
      </div>
    </div>
  ),
});
