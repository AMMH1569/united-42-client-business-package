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
          <h1 className="text-4xl font-serif text-accent">My Account</h1>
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
