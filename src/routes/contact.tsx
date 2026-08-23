import { createFileRoute } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Phone, Mail, MapPin, MessageSquare } from 'lucide-react';

export const Route = createFileRoute('/contact')({
  component: ContactPage,
  head: () => ({
    title: 'Contact Us | UNITED 42',
    meta: [
      { name: 'description', content: 'Get in touch with UNITED 42. Contact us for inquiries, support, or wholesale consultations.' },
      { property: 'og:title', content: 'Contact Us | UNITED 42' },
      { property: 'og:description', content: 'We are here to help with your premium beverage needs.' },
      { property: 'og:type', content: 'website' },
    ],
  }),
});

function ContactPage() {
  return (
    <div className="container py-20">
      <h1 className="text-5xl font-serif mb-12 text-center">Get in Touch</h1>
      
      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-1 space-y-8">
          <div className="p-8 rounded-3xl bg-surface border border-border space-y-4">
            <h3 className="text-lg font-serif">Customer Support</h3>
            <p className="text-sm text-muted-foreground">Available Mon-Sat, 9am - 6pm</p>
            <div className="space-y-4 pt-4">
              <a href="tel:+959123456789" className="flex items-center gap-4 hover:text-primary transition-colors">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center"><Phone className="h-4 w-4" /></div>
                <span className="font-bold">+95 9 123 456 789</span>
              </a>
              <a href="mailto:hello@united42.com" className="flex items-center gap-4 hover:text-primary transition-colors">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center"><Mail className="h-4 w-4" /></div>
                <span className="font-bold">hello@united42.com</span>
              </a>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center"><MessageSquare className="h-4 w-4" /></div>
                <span className="font-bold">Viber: +95 9 123 456 789</span>
              </div>
            </div>
          </div>

          <div className="p-8 rounded-3xl bg-surface border border-border flex items-center gap-4">
             <MapPin className="h-6 w-6 text-primary" />
             <div>
                <h4 className="font-bold">Yangon Showroom</h4>
                <p className="text-sm text-muted-foreground">42 Merchant Rd, Yangon, Myanmar</p>
             </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <form className="p-8 md:p-12 rounded-3xl bg-surface border border-border space-y-6">
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Name</label>
                <Input placeholder="Your full name" className="h-12 bg-background" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Email</label>
                <Input placeholder="your@email.com" className="h-12 bg-background" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Subject</label>
              <Input placeholder="How can we help?" className="h-12 bg-background" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Message</label>
              <textarea 
                className="w-full h-40 p-4 rounded-xl bg-background border border-border focus:outline-none focus:ring-1 focus:ring-primary text-sm" 
                placeholder="Write your message here..."
              />
            </div>
            <Button className="w-full h-14 rounded-full text-md font-bold">Send Message</Button>
          </form>
        </div>
      </div>
    </div>
  );
}
