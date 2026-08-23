import { createFileRoute } from "@tanstack/react-router";

// No head() here: the home route inherits title/description/og/twitter from
// __root.tsx, and ships no og:image so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  component: Index,
});

// IMPORTANT: Replace this placeholder. See ./README.md for routing conventions.
function Index() {
  return (
    <div
      className="flex min-h-screen items-center justify-center p-8 text-center"
      style={{ backgroundColor: "#fcfbf8" }}
    >
      <div className="max-w-2xl whitespace-pre-wrap font-mono text-sm text-gray-800">
        '''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''

        Build a polished, responsive e-commerce storefront named UNITED 42 for a premium liquor and beverage supplier in Myanmar.

        Implement the real storefront experience—not a landing-page mockup. Customers must be able to browse products, search and filter the catalog, view quantity pricing, save favorites, add products to a cart, complete a guest checkout, and track locally stored orders.

        IMPORTANT IMPLEMENTATION LIMITS

        - Frontend only.

        - Do not create authentication.

        - Do not create signup, login, logout, password reset, or email verification.

        - Do not create an admin dashboard.

        - Do connect a database.

        - Do not create server functions or API routes.

        - Do not use placeholder connection-error screens.

        - Store products in typed TypeScript data files.

        - Store cart, favorites, guest profile, and orders in browser localStorage.

        - Use TanStack Start, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, TanStack Router, TanStack Query, Lucide icons, and Sonner toasts.

        - Keep the standard TanStack Start files: src/router.tsx, src/routes/__root.tsx, and src/routes/index.tsx.

        - Do not use React Router DOM or create src/App.tsx.

        - Do not edit src/routeTree.gen.ts.

        - Complete the project in one implementation pass without asking design questions.

        Create and preserve this approximate structure:

        src/
          components/
            catalog/
            checkout/
            site/
            ui/
          data/
            categories.ts
            brands.ts
            products.ts
            settings.ts
          lib/
            pricing.ts
            currency.ts
            cart.tsx
            favorites.tsx
            orders.ts
            profile.ts
            recently-viewed.ts
            catalog.ts
          routes/
            __root.tsx
            index.tsx
            shop.tsx
            products.$slug.tsx
            brands.index.tsx
            brands.$slug.tsx
            categories.index.tsx
            categories.$slug.tsx
            promotions.tsx
            wholesale.tsx
            cart.tsx
            checkout.tsx
            order-confirmation.$orderId.tsx
            track.tsx
            favorites.tsx
            profile.tsx
            about.tsx
            contact.tsx
            faq.tsx
            privacy.tsx
            terms.tsx
          styles.css

        Do not add login, signup, logout, verification, account-authentication, or admin routes.
      </div>
    </div>
  );
}
