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
        <p className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl italic">
          '''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''
                                        
                                            
                                            Modify ONLY the background/visual background treatment of the existing UNITED 42 homepage.

IMPORTANT:
Do NOT change any existing text, wording, typography, font sizes, font weights, buttons, links, navigation labels, icons, layout structure, spacing, product content, functionality, routes, or components.

Do NOT remove or rewrite any content.

The only requested change is the background.

CURRENT ISSUE:
The homepage currently has a mostly solid black background, which feels too flat and outdated.

REQUIRED RESULT:
Replace the plain black background with a modern, premium, animated visual background while preserving the existing UNITED 42 dark luxury aesthetic.

The new background should feel:

Premium

Modern

Elegant

Editorial

Luxury

Sophisticated

Suitable for an international liquor and beverage e-commerce brand

Visually rich without becoming distracting

BACKGROUND DESIGN:

Create a subtle animated background using layered visual elements such as:

Very dark charcoal/graphite base

Soft warm gold/brass ambient lighting

Slow-moving translucent flowing waves

Extremely subtle light particles

Soft radial light movement

Subtle blurred golden highlights

Fine flowing lines or fabric-like curves

Gentle depth and parallax-style movement where appropriate

The animation must be slow and sophisticated.

Do NOT create:

Bright neon effects

Purple

Blue cyberpunk effects

Gaming-style animations

Excessive particles

Flashing effects

Fast movement

Decorative gradient blobs

Cartoon effects

Glassmorphism-heavy UI

Distracting background videos

The background should remain dark enough that all existing text remains highly readable.

COLOR DIRECTION:

Use the existing UNITED 42 visual identity.

Primary background:
Very dark charcoal / graphite.

Secondary ambient tones:
Warm muted gold/brass.

Highlights:
Soft champagne/gold.

Text contrast:
Keep the existing white/cream and gold text exactly as it currently appears.

Do NOT change the existing gold branding color.

ANIMATION:

Use smooth CSS-based animation where practical.

Recommended behavior:

Large translucent wave shapes slowly move horizontally.

Ambient gold light slowly shifts position.

Small particles move extremely slowly.

Background layers use subtle opacity changes.

Animation duration should generally be around 15–30 seconds.

Use ease-in-out timing.

Avoid looping movement that looks obvious or repetitive.

The animation should feel almost cinematic rather than like a typical website animation.

PERFORMANCE:

The background must be lightweight.

Do not introduce a large video file.

Prefer CSS gradients, pseudo-elements, SVG shapes, CSS transforms, or lightweight canvas only if necessary.

Do not negatively affect page loading.

Respect:

prefers-reduced-motion

When reduced motion is enabled, disable movement and show a beautiful static version of the same background.

LAYERS:

Keep the background behind all existing content.

Recommended visual layering:

Base dark charcoal background

Very subtle radial ambient lighting

Large translucent flowing wave shapes

Fine decorative flowing lines

Extremely subtle gold particles

Dark readability overlay

Existing homepage content above everything

The content must remain completely unchanged.

HERO:

The hero section should feel more visually alive than the current solid black version.

Maintain the existing:

“RETAIL & WHOLESALE SUPPLY”

“Discover More.”

“Shop Smarter.”

and ALL existing supporting text exactly as it currently exists.

Do not modify the hero content.

Do not move the hero content.

Do not change the typography.

Do not change the buttons.

Do not change the navigation.

Only improve the visual background behind it.

HEADER:

Keep the existing header exactly as it is.

Do not change:

UNITED 42 logo

Navigation

Search icon

Favorites icon

Cart icon

Profile icon

Header height

Header spacing

Header typography

Header links

The background treatment may subtly continue behind the header, but the header must remain readable and visually separated.

TOP ANNOUNCEMENT BAR:

Do not modify the announcement bar.

Keep all existing text and styling exactly as it is.

Do not change:

“YANGON-WIDE DELIVERY · RETAIL & WHOLESALE SUPPLY”

“EXCHANGE RATE”

“$1 USD = 3,500 MMK”

“MANUAL VERIFICATION REQUIRED”

Only the main page background should be improved.

MOBILE:

Apply the same visual concept to mobile.

Make sure:

No horizontal overflow

No performance problems

Text remains readable

Animation remains subtle

Background does not interfere with mobile navigation

Fixed elements remain unchanged

IMPORTANT FINAL RULE:

This is a VISUAL BACKGROUND-ONLY modification.

Do not redesign the website.

Do not rewrite any content.

Do not change any text.

Do not change any buttons.

Do not change any links.

Do not change any routes.

Do not change any functionality.

Do not change authentication.

Do not change the shopping cart.

Do not change checkout.

Do not change the AI assistant.

Do not change product components.

Do not change header navigation.

Do not change footer.

Do not change typography.

Do not change spacing.

Do not change the existing UNITED 42 branding.

ONLY replace the flat black background with a premium modern animated background that matches the existing luxury gold-and-dark visual identity.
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
