import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { sendContactInquiry } from "@/lib/contact.functions";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us | UNITED 42 Premium Support" },
      {
        name: "description",
        content:
          "Get in touch with UNITED 42 for inquiries about retail, wholesale, or our premium spirit collection in Yangon.",
      },
      { property: "og:title", content: "Contact Us | UNITED 42" },
      {
        property: "og:description",
        content:
          "Reach the UNITED 42 concierge team in Yangon for retail orders, wholesale supply and product enquiries.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://united42.shop/contact" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://united42.shop/contact" }],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "General Inquiry",
    message: "",
  });

  const send = useMutation({
    mutationFn: useServerFn(sendContactInquiry),
    onSuccess: () => {
      toast.success("Message sent — our concierge team will reply shortly.");
      setForm({ name: "", email: "", subject: "General Inquiry", message: "" });
    },
    onError: (err) => toast.error(err?.message || "Could not send your message. Please try again."),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || form.message.trim().length < 5) {
      toast.error("Please add your name, email and a short message.");
      return;
    }
    send.mutate({ data: form });
  };

  return (
    <div className="container mx-auto px-4 py-32 max-w-6xl">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
        <div className="space-y-12">
          <div className="space-y-4">
            <h1 className="font-serif text-5xl md:text-6xl text-primary">Get in Touch</h1>
            <p className="text-muted-foreground text-lg">
              Our concierge team is available to assist with your premium beverage needs.
            </p>
          </div>

          <div className="space-y-8">
            <div className="flex gap-6">
              <div className="h-12 w-12 rounded-full border border-accent/30 flex items-center justify-center shrink-0">
                <span className="text-accent font-serif text-xl">A</span>
              </div>
              <div>
                <h2 className="font-serif text-xl mb-1">Online Based</h2>
                <p className="text-sm text-muted-foreground">
                  Serving customers across Myanmar through our online store
                </p>
              </div>
            </div>

            <div className="flex gap-6">
              <div className="h-12 w-12 rounded-full border border-accent/30 flex items-center justify-center shrink-0">
                <span className="text-accent font-serif text-xl">T</span>
              </div>
              <div>
                <h2 className="font-serif text-xl mb-1">Concierge Line</h2>
                <a
                  href="tel:+9595092762"
                  className="text-sm text-muted-foreground hover:text-accent transition-colors"
                >
                  +95 9 509 2762
                </a>
              </div>
            </div>

            <div className="flex gap-6">
              <div className="h-12 w-12 rounded-full border border-accent/30 flex items-center justify-center shrink-0">
                <span className="text-accent font-serif text-xl">V</span>
              </div>
              <div>
                <h2 className="font-serif text-xl mb-1">Viber</h2>
                <a
                  href="viber://chat?number=+9595092762"
                  className="text-sm text-muted-foreground hover:text-accent transition-colors"
                >
                  +95 9 509 2762
                </a>
              </div>
            </div>

            <div className="flex gap-6">
              <div className="h-12 w-12 rounded-full border border-accent/30 flex items-center justify-center shrink-0">
                <span className="text-accent font-serif text-xl">F</span>
              </div>
              <div>
                <h2 className="font-serif text-xl mb-1">Facebook</h2>
                <a
                  href="https://www.facebook.com/united42liquorstore"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-muted-foreground hover:text-accent transition-colors"
                >
                  facebook.com/united42liquorstore
                </a>
              </div>
            </div>

            <div className="flex gap-6">
              <div className="h-12 w-12 rounded-full border border-accent/30 flex items-center justify-center shrink-0">
                <span className="text-accent font-serif text-xl">E</span>
              </div>
              <div>
                <h2 className="font-serif text-xl mb-1">Direct Inquiry</h2>
                <p className="text-sm text-muted-foreground">united424242@gmail.com</p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-border/50 bg-card/30 p-10 backdrop-blur-sm">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label
                  htmlFor="contact-name"
                  className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground"
                >
                  Full Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full bg-background/50 border border-border/50 rounded-lg px-4 py-3 focus:outline-none focus:border-accent transition-colors"
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="contact-email"
                  className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full bg-background/50 border border-border/50 rounded-lg px-4 py-3 focus:outline-none focus:border-accent transition-colors"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label
                htmlFor="contact-subject"
                className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground"
              >
                Subject
              </label>
              <select
                id="contact-subject"
                name="subject"
                value={form.subject}
                onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                className="w-full bg-background/50 border border-border/50 rounded-lg px-4 py-3 focus:outline-none focus:border-accent transition-colors appearance-none"
              >
                <option>General Inquiry</option>
                <option>Wholesale Application</option>
                <option>Event Supply</option>
                <option>Track My Order</option>
              </select>
            </div>
            <div className="space-y-2">
              <label
                htmlFor="contact-message"
                className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                required
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                rows={5}
                className="w-full bg-background/50 border border-border/50 rounded-lg px-4 py-3 focus:outline-none focus:border-accent transition-colors resize-none"
              ></textarea>
            </div>
            <button
              type="submit"
              disabled={send.isPending}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-4 font-serif text-xl font-bold text-accent-foreground transition-all hover:bg-accent/90 disabled:opacity-60"
            >
              {send.isPending && <Loader2 className="h-5 w-5 animate-spin" />}
              {send.isPending ? "Sending..." : "Send Concierge Message"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
