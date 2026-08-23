import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-12 md:py-24 space-y-24">
      <div className="max-w-3xl mx-auto text-center space-y-8">
        <h1 className="text-5xl md:text-7xl font-serif font-bold italic">Heritage & Spirit</h1>
        <p className="text-xl text-muted-foreground leading-relaxed">
          Founded in the heart of Yangon, UNITED 42 was born from a singular vision: to curate the world's most exceptional spirits for the discerning palate of Myanmar.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
        <div className="space-y-8">
          <h2 className="text-3xl font-serif font-bold">The Cellar Master's Curation</h2>
          <p className="text-muted-foreground leading-relaxed">
            Every bottle in our collection is hand-selected. We don't just stock liquor; we curate experiences. From the misty highlands of Scotland to the prestigious chateaus of Cognac, our journey is defined by authenticity and excellence.
          </p>
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-2">
              <p className="text-4xl font-serif font-bold text-primary">500+</p>
              <p className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">Unique Labels</p>
            </div>
            <div className="space-y-2">
              <p className="text-4xl font-serif font-bold text-primary">42</p>
              <p className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">House Brands</p>
            </div>
          </div>
        </div>
        <div className="aspect-[4/5] bg-white/5 rounded-3xl overflow-hidden border border-white/10">
          <img 
            src="https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80" 
            alt="Editorial bottle photography" 
            className="w-full h-full object-cover opacity-60"
          />
        </div>
      </div>
    </div>
  );
}
