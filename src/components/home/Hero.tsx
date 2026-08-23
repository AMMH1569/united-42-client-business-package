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
        <p className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl whitespace-pre-line">
          {"'''Do not make any visual modifications. The phrases I write are commands to understand what I want, not to be written down. Understand their content well, then execute what is required.'''\n                                        \n                                            \n                                            Continue developing UNITED 42.\n\nNow implement the AI Customer Support Assistant.\n\nIMPORTANT:\n\nThe assistant must be grounded in UNITED 42's actual business information.\n\nIt must NOT invent:\n\n- Product prices\n\n- Product availability\n\n- Wholesale prices\n\n- Delivery information\n\n- Payment information\n\n- Business policies\n\nAI KNOWLEDGE:\n\nThe assistant should be able to answer questions about:\n\n- Products\n\n- Product specifications\n\n- Current prices\n\n- Wholesale prices\n\n- Product availability\n\n- Brands\n\n- Categories\n\n- Promotions\n\n- Collections\n\n- Delivery\n\n- Payment\n\n- KBZ Pay instructions\n\n- United 42 business information\n\n- Facebook\n\n- Viber\n\n- Phone\n\nGROUNDING:\n\nCreate an AI knowledge system backed by database content.\n\nKnowledge should be sourced from:\n\n- Products\n\n- Brands\n\n- Categories\n\n- Articles\n\n- Site settings\n\n- Delivery settings\n\n- Payment settings\n\n- AI knowledge records\n\nDo not hardcode business answers into the chatbot component.\n\nAI RESPONSE RULE:\n\nIf the assistant has insufficient reliable information, it must clearly say it cannot confirm the answer and direct the customer to human support.\n\nIt must never confidently invent an answer.\n\nUI:\n\nCreate a floating assistant button.\n\nClick:\n\n→ opens chat panel\n\nChat panel:\n\n- UNITED 42 AI Support\n\n- Conversation history\n\n- Message input\n\n- Send button\n\n- Loading state\n\n- Error state\n\n- Human support CTA\n\nHuman support options:\n\n- Facebook\n\n- Viber\n\n- Phone\n\nThe assistant should be mobile-friendly.\n\nSECURITY:\n\nDo not expose private database information to the AI.\n\nNever expose:\n\n- Customer passwords\n\n- Payment screenshots\n\n- Private customer orders\n\n- Admin credentials\n\n- Private customer addresses\n\nAI must only receive information necessary to answer the customer's question.\n\nADMIN AI KNOWLEDGE MANAGEMENT:\n\nCreate an admin interface where authorized administrators can:\n\n- Add knowledge\n\n- Edit knowledge\n\n- Delete knowledge\n\n- Publish/unpublish knowledge\n\n- View AI knowledge sources\n\nARCHITECTURE:\n\nUse a provider abstraction so the AI provider can be changed later without rewriting the storefront."}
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
