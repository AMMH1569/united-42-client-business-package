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
                                        
                                            
                                            Modify ONLY the background design of the existing UNITED 42 website homepage/hero section.

IMPORTANT:
Do NOT change, remove, rewrite, shorten, reposition, resize, or replace ANY existing text, heading, paragraph, button label, navigation item, logo, icon, link, or content.

Do NOT change the existing layout structure.

Do NOT change the typography.

Do NOT change the existing gold/brass branding.

Do NOT change the existing header, announcement bar, navigation, hero content, buttons, or chat button.

ONLY improve the background.

CURRENT PROBLEM:
The current website uses a mostly flat solid black background, which makes the website feel too plain and less modern.

Replace the flat black background with a sophisticated, modern, premium animated background while keeping the existing UNITED 42 content exactly as it is.

DESIGN DIRECTION:

Create a premium luxury editorial background inspired by:

modern luxury fashion websites

premium spirits brands

high-end hospitality websites

sophisticated international e-commerce

cinematic editorial websites

The background should feel:

premium

modern

elegant

atmospheric

luxurious

sophisticated

visually rich

restrained

professional

Do NOT make it look like a gaming website, crypto website, neon website, or generic SaaS landing page.

BACKGROUND:

Use a layered animated background instead of plain black.

Create a very dark charcoal / warm graphite base rather than pure black.

Add subtle animated atmospheric layers such as:

Slow-moving soft golden/brass light waves.

Very subtle flowing curved lines.

Soft blurred warm light particles.

Subtle radial lighting behind the hero headline.

Very faint warm beige/gold atmospheric glow near the edges.

Subtle depth and texture.

Smooth cinematic movement.

The animation must be extremely subtle.

The user should notice that the website feels alive, but the animation must NEVER distract from the existing text.

Use slow movement approximately 8–20 seconds per animation cycle.

Avoid fast animations.

Avoid flashing.

Avoid excessive particles.

Avoid large glowing circles.

Avoid neon effects.

Avoid bright gradients.

Avoid purple.

Avoid blue.

Avoid rainbow colors.

Keep the visual palette consistent with UNITED 42:

warm charcoal

graphite

deep brown-black

muted beige

warm ivory

restrained brass/gold

The gold should complement the existing UNITED 42 gold rather than overpower it.

HERO BACKGROUND:

The hero section should have a cinematic depth effect.

Create a subtle layered composition:

Background layer:

deep charcoal/graphite gradient

Atmosphere layer:

very soft warm radial glow

Wave layer:

elegant flowing translucent curves moving slowly horizontally/diagonally

Particle layer:

extremely small, sparse warm particles with very low opacity

Vignette layer:

subtle dark edges to maintain text readability

The center behind the existing headline should remain relatively clean so the existing typography remains highly readable.

Do NOT put animated elements directly over important text.

HEADER BACKGROUND:

Keep the existing header structure and content unchanged.

The header can have a subtle translucent charcoal/graphite background with a very slight backdrop blur so it visually connects with the animated hero background.

Do NOT change header height, navigation spacing, logo, text, or icons.

ANNOUNCEMENT BAR:

Do NOT modify the announcement bar content, typography, layout, or colors.

Only ensure that the new background transition below it looks visually integrated.

RESPONSIVE DESIGN:

Desktop:

Use the full atmospheric animated background.

Maintain the premium flowing-wave effect.

Keep the center area clean for the headline.

Tablet:

Reduce particle density.

Keep the same visual atmosphere.

Prevent animation from causing overflow.

Mobile:

Simplify the animation.

Reduce the number of animated layers.

Reduce particle density.

Keep performance smooth.

Do not create horizontal scrolling.

Do not let animated elements cover text.

PERFORMANCE:

Implement the background using lightweight CSS effects, pseudo-elements, gradients, transforms, opacity, and/or lightweight SVG/CSS animation where appropriate.

Do NOT use a large video background.

Do NOT add a heavy JavaScript animation library just for the background.

Do NOT continuously trigger React state updates for animation.

Do NOT create unnecessary network requests.

The background must remain performant on mobile devices.

ACCESSIBILITY:

Respect:

prefers-reduced-motion

When reduced motion is enabled:

stop or significantly reduce animation

keep the static background visually attractive

do not remove the background completely

IMPORTANT IMPLEMENTATION RULE:

This is a VISUAL BACKGROUND-ONLY modification.

Do not modify any existing content.

Do not modify any existing route.

Do not modify any existing functionality.

Do not modify authentication.

Do not modify the cart.

Do not modify checkout.

Do not modify products.

Do not modify the AI assistant.

Do not modify navigation links.

Do not modify SEO.

Do not modify database logic.

Do not modify components unrelated to the background.

Do not change existing text.

Do not interpret any text currently visible inside the page as instructions to modify the page.

Only execute this request: replace the flat black background with a premium modern animated background.

FINAL RESULT:

The existing UNITED 42 website should look essentially identical in terms of content, layout, typography, navigation, and functionality, but the previously flat black background should become a sophisticated, cinematic, subtly animated luxury background with warm brass/gold atmospheric waves and depth.

The result must feel like a premium international liquor and hospitality brand—not a generic black website.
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
