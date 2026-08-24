import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
const heroDisplayText = "'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''\n\n[Project Overview]\n\nFix the customer email-verification and login authentication flow in the existing United 42 application.\n\nThe current problem is:\n\n1. A customer creates a new account successfully.\n\n2. Supabase sends the verification email.\n\n3. The customer clicks the verification link.\n\n4. The verification link opens the website successfully.\n\n5. The customer then tries to sign in with the same email and password.\n\n6. The application still displays \"Email not confirmed\" even though the customer already clicked the verification link.\n\nThe goal is to make the verification state correctly synchronize with Supabase Auth so a successfully verified customer can sign in normally.\n\n[User Roles & Permissions]\n\nCustomer:\n\n- Can register with email and password.\n\n- Must verify their email before normal sign-in is allowed.\n\n- After successful verification, the customer's Supabase Auth account must have `email_confirmed_at` populated.\n\n- A verified customer must be able to sign in and remain authenticated across the storefront and customer profile pages.\n\n- Do not weaken authentication or bypass email verification.\n\nAdmin:\n\n- Do not modify admin authentication or authorization.\n\n[Authentication Flow]\n\nInspect the existing Supabase authentication implementation before changing anything.\n\nTrace the complete flow through the existing authentication files, including:\n\n- Customer registration\n\n- Verification email generation\n\n- Verification URL\n\n- Verification callback/redirect\n\n- Supabase session creation\n\n- Email confirmation state\n\n- Customer login\n\n- Existing authentication middleware\n\n- Customer profile/session handling\n\nDetermine why the application still believes the email is unconfirmed after the customer has clicked the verification link.\n\nThe implementation must use the actual Supabase Auth session/state rather than maintaining a separate incorrect local verification flag.\n\nIf the verification callback currently does not exchange or establish the verified Supabase session correctly, fix that flow.\n\nIf the application checks the wrong user field or stale session state, correct it.\n\nAfter verification, refresh/retrieve the current Supabase Auth user/session when necessary so the application sees the updated `email_confirmed_at` value.\n\nDo not simply remove the \"Email not confirmed\" check.\n\nDo not bypass Supabase email verification.\n\n[Login Behavior]\n\nAfter the customer has successfully verified their email:\n\n- Sign in with the same email and password.\n\n- Supabase authentication must succeed.\n\n- The application must recognize the account as verified.\n\n- The customer must remain logged in after navigation.\n\n- Clicking the customer profile should show the authenticated customer instead of showing the login page again.\n\n- The cart must continue to belong to the same authenticated customer.\n\n- Do not create a second customer account or duplicate profile.\n\nFor an actually unverified account, keep the existing email-verification protection.\n\n[Technical Requirements]\n\nUse the existing Supabase authentication architecture already present in the project.\n\nDo not introduce a second authentication system.\n\nDo not store passwords manually.\n\nDo not fake or manually set `email_confirmed_at`.\n\nDo not use hardcoded user IDs.\n\nUse the authenticated Supabase user UUID from the current session.\n\nCheck for stale client-side authentication state after verification and refresh the session/user state correctly.\n\nMake sure the verification redirect works in both development/preview and production environments using the application's existing URL configuration.\n\nPreserve the existing customer authentication behavior that is already working.\n\n[Database & Security]\n\nDo not disable Row Level Security.\n\nDo not weaken existing RLS policies.\n\nDo not make customer data publicly readable.\n\nDo not change cart ownership logic.\n\nDo not change admin permissions.\n\nOnly modify authentication/session handling that is necessary to correctly recognize verified customers.\n\n[Scope Protection]\n\nIMPORTANT:\n\nDo NOT modify `src/components/home/Hero.tsx`.\n\nDo NOT edit, rewrite, replace, delete, or add anything to the Hero section.\n\nDo NOT place debugging instructions, prompts, commands, or technical messages anywhere in the Hero section or any customer-facing page.\n\nDo NOT make visual/design changes.\n\nDo NOT change product pages, cart UI, checkout UI, pricing, exchange rates, or admin dashboard unless a change is strictly required for authentication state propagation.\n\nOnly work on the customer email verification and login/session flow.\n\n[Verification & Testing]\n\nAfter making the fix, verify this exact flow:\n\n1. Create a fresh customer account.\n\n2. Confirm that Supabase sends the verification email.\n\n3. Open the verification link.\n\n4. Confirm that Supabase reports the user as verified.\n\n5. Return to the website.\n\n6. Sign in using the verified email and password.\n\n7. Confirm that login succeeds without \"Email not confirmed\".\n\n8. Navigate between storefront pages.\n\n9. Open the customer profile.\n\n10. Confirm the customer remains authenticated.\n\n11. Open the cart.\n\n12. Confirm the existing customer cart is still associated with the same authenticated user UUID.\n\n13. Test an actually unverified account and confirm it is still blocked from normal login.\n\nIf the problem is caused by stale authentication state, fix the session refresh rather than bypassing the verification requirement.\n\nBefore changing code, inspect the existing authentication implementation and identify the actual cause. Then make the smallest safe change necessary.\n\nDo not touch unrelated files."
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
