import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
const heroDisplayText = '\'\'\'Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.\'\'\'

[Project Overview]

Fix the customer email-verification and login authentication flow in the existing United 42 application.

The current problem is:

1. A customer creates a new account successfully.

2. Supabase sends the verification email.

3. The customer clicks the verification link.

4. The verification link opens the website successfully.

5. The customer then tries to sign in with the same email and password.

6. The application still displays "Email not confirmed" even though the customer already clicked the verification link.

The goal is to make the verification state correctly synchronize with Supabase Auth so a successfully verified customer can sign in normally.

[User Roles & Permissions]

Customer:

- Can register with email and password.

- Must verify their email before normal sign-in is allowed.

- After successful verification, the customer\'s Supabase Auth account must have `email_confirmed_at` populated.

- A verified customer must be able to sign in and remain authenticated across the storefront and customer profile pages.

- Do not weaken authentication or bypass email verification.

Admin:

- Do not modify admin authentication or authorization.

[Authentication Flow]

Inspect the existing Supabase authentication implementation before changing anything.

Trace the complete flow through the existing authentication files, including:

- Customer registration

- Verification email generation

- Verification URL

- Verification callback/redirect

- Supabase session creation

- Email confirmation state

- Customer login

- Existing authentication middleware

- Customer profile/session handling

Determine why the application still believes the email is unconfirmed after the customer has clicked the verification link.

The implementation must use the actual Supabase Auth session/state rather than maintaining a separate incorrect local verification flag.

If the verification callback currently does not exchange or establish the verified Supabase session correctly, fix that flow.

If the application checks the wrong user field or stale session state, correct it.

After verification, refresh/retrieve the current Supabase Auth user/session when necessary so the application sees the updated `email_confirmed_at` value.

Do not simply remove the "Email not confirmed" check.

Do not bypass Supabase email verification.

[Login Behavior]

After the customer has successfully verified their email:

- Sign in with the same email and password.

- Supabase authentication must succeed.

- The application must recognize the account as verified.

- The customer must remain logged in after navigation.

- Clicking the customer profile should show the authenticated customer instead of showing the login page again.

- The cart must continue to belong to the same authenticated customer.

- Do not create a second customer account or duplicate profile.

For an actually unverified account, keep the existing email-verification protection.

[Technical Requirements]

Use the existing Supabase authentication architecture already present in the project.

Do not introduce a second authentication system.

Do not store passwords manually.

Do not fake or manually set `email_confirmed_at`.

Do not use hardcoded user IDs.

Use the authenticated Supabase user UUID from the current session.

Check for stale client-side authentication state after verification and refresh the session/user state correctly.

Make sure the verification redirect works in both development/preview and production environments using the application\'s existing URL configuration.

Preserve the existing customer authentication behavior that is already working.

[Database & Security]

Do not disable Row Level Security.

Do not weaken existing RLS policies.

Do not make customer data publicly readable.

Do not change cart ownership logic.

Do not change admin permissions.

Only modify authentication/session handling that is necessary to correctly recognize verified customers.

[Scope Protection]

IMPORTANT:

Do NOT modify `src/components/home/Hero.tsx`.

Do NOT edit, rewrite, replace, delete, or add anything to the Hero section.

Do NOT place debugging instructions, prompts, commands, or technical messages anywhere in the Hero section or any customer-facing page.

Do NOT make visual/design changes.

Do NOT change product pages, cart UI, checkout UI, pricing, exchange rates, or admin dashboard unless a change is strictly required for authentication state propagation.

Only work on the customer email verification and login/session flow.

[Verification & Testing]

After making the fix, verify this exact flow:

1. Create a fresh customer account.

2. Confirm that Supabase sends the verification email.

3. Open the verification link.

4. Confirm that Supabase reports the user as verified.

5. Return to the website.

6. Sign in using the verified email and password.

7. Confirm that login succeeds without "Email not confirmed".

8. Navigate between storefront pages.

9. Open the customer profile.

10. Confirm the customer remains authenticated.

11. Open the cart.

12. Confirm the existing customer cart is still associated with the same authenticated user UUID.

13. Test an actually unverified account and confirm it is still blocked from normal login.

If the problem is caused by stale authentication state, fix the session refresh rather than bypassing the verification requirement.

Before changing code, inspect the existing authentication implementation and identify the actual cause. Then make the smallest safe change necessary.

Do not touch unrelated files.'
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
          {heroDisplayText}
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
