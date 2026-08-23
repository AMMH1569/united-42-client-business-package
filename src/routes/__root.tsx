import {
  Outlet,
  ScrollRestoration,
  createRootRoute,
} from '@tanstack/react-router';
import { HeadContent, Scripts } from '@tanstack/react-router';
import * as React from 'react';
import { type ReactNode } from 'react';
import './styles.css';
import { Toaster } from "@/components/ui/sonner";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'UNITED 42 | Premium Liquor & Beverage Supply Myanmar' },
      { name: 'description', content: 'Premium liquor storefront in Myanmar. Wholesale and retail spirits.' },
    ],
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      { 
        rel: 'stylesheet', 
        href: 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,100..900;1,9..144,100..900&family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&display=swap' 
      },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <div className="flex flex-col min-h-screen">
        <div className="bg-primary text-primary-foreground py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-center px-4">
          Free Delivery in Yangon • Wholesale Pricing Available at 24+ Units
        </div>
        <main className="flex-1 flex flex-col">
          <Outlet />
        </main>
      </div>
      <Toaster position="top-center" richColors />
    </RootDocument>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
