import { createFileRoute } from "@tanstack/react-router";
import { Mail, Phone, MapPin, MessageSquare } from "lucide-react";

export const Route = createFileRoute("/contact")({
  component: ContactPage,
});

function ContactPage() {
  return (
    <div className="container mx-auto px-4 py-12 md:py-24 space-y-16">
      <div className="max-w-2xl mx-auto text-center space-y-6">
        <h1 className="text-4xl md:text-5xl font-serif font-bold italic">Get in Touch</h1>
        <p className="text-muted-foreground">Whether you're inquiring about a rare vintage or seeking wholesale partnership, our concierge is here to assist.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          {[
            { icon: Phone, title: "Concierge", detail: "+95 9 123 456 789" },
            { icon: Mail, title: "Email", detail: "concierge@united42.mm" },
            { icon: MessageSquare, title: "Viber", detail: "UNITED 42 Official" },
            { icon: MapPin, title: "Main Cellar", detail: "No. 42, Pyay Road, Yangon, Myanmar" }
          ].map((item, i) => (
            <div key={i} className="p-8 premium-card rounded-2xl flex gap-6 items-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                <item.icon className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-1">
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">{item.title}</p>
                <p className="text-sm font-bold">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-2 premium-card p-12 rounded-3xl space-y-8">
          <h2 className="text-2xl font-serif font-bold">Send a Message</h2>
          <form className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Name</label>
              <input type="text" className="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-md focus:outline-none focus:border-primary" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Email / Phone</label>
              <input type="text" className="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-md focus:outline-none focus:border-primary" />
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Message</label>
              <textarea rows={6} className="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-md focus:outline-none focus:border-primary resize-none" />
            </div>
            <button className="md:col-span-2 py-4 bg-primary text-primary-foreground font-bold uppercase tracking-widest text-xs rounded-lg hover:opacity-90 transition-opacity">
              Dispatch Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
