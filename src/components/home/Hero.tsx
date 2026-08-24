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
        <p className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl italic">
          '''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''
                                        
                                            
                                            Fix the existing UNITED 42 authentication and profile routing.

IMPORTANT: Do not redesign the website. Do not modify unrelated pages, components, text, colors, layout, or existing functionality.

The problem is:

When an Admin logs in, the Admin Dashboard opens correctly.

However, when the Admin returns to the customer homepage and clicks the Profile icon, the website opens the CUSTOMER profile.

Admin and Customer profiles must be completely separated.

IMPLEMENT THE FOLLOWING BEHAVIOR:

1. ADMIN PROFILE

When an authenticated Admin is logged in:

The Admin session must remain active while navigating the website.

When the Admin visits the homepage / and clicks the Profile icon, it MUST open the Admin Profile / Admin Account area.

It must NOT open the customer /profile page.

The Admin Profile should route to an appropriate admin account page, preferably:

/admin/profile

If the existing Admin Dashboard already has an account/profile page, reuse that existing route instead of creating a duplicate.

The Admin Profile must remain part of the protected Admin area.

2. CUSTOMER PROFILE

When a normal Customer signs up and logs in:

The Customer session must remain active.

When the Customer visits the homepage / and clicks the Profile icon, it MUST open the existing customer profile page:

/profile

It must NOT open /admin/profile.

It must NOT open the Admin Dashboard.

3. PROFILE BUTTON ROUTING

The global Header currently contains the Profile icon.

Update ONLY the profile button's routing logic.

The Profile button must determine the currently authenticated user's role from the REAL authentication/session state.

Behavior:

IF authenticated user role = admin:

Profile button → /admin/profile

IF authenticated user role = customer:

Profile button → /profile

IF no user is authenticated:

Profile button → existing customer login page.

Do NOT determine the role from:

localStorage flags

URL parameters

manually editable frontend variables

isAdmin=true

hardcoded email addresses

hardcoded passwords

Use the existing authentication/session system.

4. ADMIN SECURITY

Admin authorization must remain server-side.

A customer must never be able to access:

/admin/*

simply by changing the URL.

If a normal customer tries to access /admin/profile or another protected admin route:

deny access

redirect them appropriately

do not expose admin information.

Likewise, an unauthenticated user must not access protected Admin pages.

5. CUSTOMER SECURITY

Customers must only see their own customer information.

A customer must not be able to access another customer's:

profile

addresses

orders

favorites

payment information

private information.

6. ADMIN DASHBOARD NAVIGATION

When Admin is logged in:

Admin Dashboard → Homepage → Profile icon

must remain authenticated as the Admin.

Example:

/admin/login
→ /admin
→ /
→ click Profile
→ /admin/profile

Do NOT force the Admin to log in again when moving between these pages.

7. CUSTOMER NAVIGATION

When Customer is logged in:

/login
→ /
→ click Profile
→ /profile

The customer must remain authenticated.

Do NOT redirect the customer to the Admin Dashboard.

8. LOGOUT

Admin Logout must only log out the Admin session.

Customer Logout must only log out the Customer session.

After Admin logout:

/ → Profile → customer login

After Customer logout:

/ → Profile → customer login

Do not leave stale authentication state behind.

9. HEADER STATE

The global Header must correctly reflect the current authenticated role.

When Admin is logged in:

Profile icon should represent the Admin account.

Clicking it opens /admin/profile.

When Customer is logged in:

Profile icon should represent the Customer account.

Clicking it opens /profile.

When logged out:

Profile icon opens the existing customer login page.

Do not change the existing Header visual design.

10. DO NOT CREATE A SECOND AUTH SYSTEM

Use the authentication system that already exists in this project.

Do not create:

a second authentication provider

duplicate sessions

fake authentication

hardcoded admin credentials

localStorage-based authentication

client-only admin authorization.

Reuse the existing user role / authorization structure.

11. FINAL TEST

Test all of these cases:

Admin logs in → Admin Dashboard.

Admin goes to homepage → Profile → Admin Profile.

Admin does NOT enter Customer Profile.

Customer signs up → Customer account.

Customer logs in → Customer Profile.

Customer does NOT enter Admin Profile.

Logged-out user → Profile → Customer Login.

Admin can navigate homepage and return to Admin Profile without logging in again.

Customer can navigate homepage and return to Customer Profile without logging in again.

Customer cannot access /admin/*.

Unauthenticated users cannot access /admin/*.

Admin cannot accidentally be treated as a customer by the global Profile button.

Customer cannot accidentally be treated as an admin by the global Profile button.

Logout correctly clears the corresponding authenticated state.

No console errors.

No hydration errors.

Do not change unrelated UNITED 42 design or functionality.

Implement this as a correction to the EXISTING authentication/profile system, not as a new independent system.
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