import { createFileRoute, Link, useParams } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { ShoppingBag, Search } from 'lucide-react';

export const Route = createFileRoute('/order-confirmation/$orderId')({
  component: OrderConfirmationPage,
});

function OrderConfirmationPage() {
  const { orderId } = useParams({ from: '/order-confirmation/$orderId' });

  return (
    <div className="container py-32 text-center flex flex-col items-center gap-6">
      <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
        <ShoppingBag className="h-10 w-10 text-primary" />
      </div>
      <h1 className="text-3xl font-serif">Order Confirmed</h1>
      <p className="text-muted-foreground max-w-sm">
        Thank you for your order! Your reference number is <span className="font-bold text-foreground">{orderId}</span>.
        We will process your order shortly and notify you via phone.
      </p>
      <div className="flex gap-4 mt-8">
        <Button asChild className="rounded-full px-8">
          <Link to="/track" search={{ orderId }}>Track Order</Link>
        </Button>
        <Button asChild variant="outline" className="rounded-full px-8">
          <Link to="/" search={{}}>Go Home</Link>
        </Button>
      </div>
    </div>
  );
}
