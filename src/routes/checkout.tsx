import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useCart } from '@/hooks/useCart';
import { products } from '@/data/products';
import { formatUSD, formatMMK, resolveTier } from '@/lib/pricing';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Check, ChevronRight, ChevronLeft, CreditCard, Truck, User, Search, FileText } from 'lucide-react';
import { toast } from 'sonner';

type Step = 'details' | 'delivery' | 'review' | 'payment' | 'proof' | 'submit';

export const Route = createFileRoute('/checkout')({
  component: CheckoutPage,
  head: () => ({
    title: 'Secure Checkout | UNITED 42',
    meta: [
      { name: 'description', content: 'Complete your order for premium beverages and authentic spirits.' },
      { property: 'og:title', content: 'Secure Checkout | UNITED 42' },
      { property: 'og:type', content: 'website' },
    ],
  }),
});

function CheckoutPage() {
  const { items, clear } = useCart();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('details');
  const [formData, setFormData] = useState({
    name: '', phone: '', email: '',
    city: '', township: '', address: '', instructions: '',
    paymentMethod: 'kbzpay' as 'bank' | 'kbzpay' | 'cod'
  });

  const cartProducts = items.map(item => ({
    ...item,
    product: products.find(p => p.id === item.productId)!
  })).filter(item => item.product);

  const cartSubtotalUSD = cartProducts.reduce((sum, item) => {
    const tier = resolveTier(item.product.priceTiers, item.quantity);
    return sum + (tier.unitPrice * item.quantity);
  }, 0);

  const steps: { id: Step; label: string; icon: any }[] = [
    { id: 'details', label: 'Details', icon: User },
    { id: 'delivery', label: 'Delivery', icon: Truck },
    { id: 'review', label: 'Review', icon: Search },
    { id: 'payment', label: 'Payment', icon: CreditCard },
    { id: 'proof', label: 'Proof', icon: FileText },
    { id: 'submit', label: 'Finish', icon: Check },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === step);

  const handleNext = () => {
    if (step === 'details') setStep('delivery');
    else if (step === 'delivery') setStep('review');
    else if (step === 'review') setStep('payment');
    else if (step === 'payment') setStep('proof');
    else if (step === 'proof') setStep('submit');
  };

  const handleBack = () => {
    if (step === 'delivery') setStep('details');
    else if (step === 'review') setStep('delivery');
    else if (step === 'payment') setStep('review');
    else if (step === 'proof') setStep('payment');
  };

  const handleSubmit = () => {
    const orderId = `U42-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    
    const orderItems = cartProducts.map(item => {
      const tier = resolveTier(item.product.priceTiers, item.quantity);
      return {
        productId: item.productId,
        productName: item.product.name,
        quantity: item.quantity,
        priceAtPurchase: tier.unitPrice * item.quantity,
        unitPrice: tier.unitPrice
      };
    });

    const order = { 
      id: orderId, 
      items: orderItems, 
      formData, 
      subtotal: cartSubtotalUSD, 
      date: new Date().toISOString() 
    };
    
    const savedOrders = JSON.parse(localStorage.getItem('u42-orders') || '[]');
    localStorage.setItem('u42-orders', JSON.stringify([...savedOrders, order]));
    clear();
    toast.success('Order placed successfully!');
    navigate({ to: '/order-confirmation/$orderId', params: { orderId } });
  };

  if (items.length === 0 && step !== 'submit') {
    navigate({ to: '/shop', search: { sort: 'featured' } });
    return null;
  }

  return (
    <div className="container py-12 max-w-5xl">
      <div className="flex flex-col gap-12">
        {/* Progress Bar */}
        <div className="flex items-center justify-between relative px-4">
          <div className="absolute top-1/2 left-0 w-full h-1 bg-border -translate-y-1/2 z-0" />
          <div 
            className="absolute top-1/2 left-0 h-1 bg-primary -translate-y-1/2 z-0 transition-all duration-500" 
            style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
          />
          {steps.map((s, i) => {
            const Icon = s.icon;
            const isCompleted = currentStepIndex > i;
            const isActive = currentStepIndex === i;
            return (
              <div key={s.id} className="relative z-10 flex flex-col items-center gap-2 group">
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center transition-colors border-2",
                  isCompleted ? "bg-primary border-primary text-background" : 
                  isActive ? "bg-background border-primary text-primary" : 
                  "bg-background border-border text-muted-foreground"
                )}>
                  {isCompleted ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                </div>
                <span className={cn("text-[10px] uppercase font-bold tracking-widest absolute -bottom-6 hidden sm:block", isActive ? "text-primary" : "text-muted-foreground")}>
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-3 gap-12 mt-4">
          <div className="lg:col-span-2 space-y-8">
            {step === 'details' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-serif">Customer Information</h2>
                <div className="grid gap-4">
                  <Input placeholder="Full Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                  <Input placeholder="Phone Number" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                  <Input placeholder="Email Address" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
              </div>
            )}

            {step === 'delivery' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-serif">Delivery Address</h2>
                <div className="grid gap-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Input placeholder="City" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
                    <Input placeholder="Township" value={formData.township} onChange={e => setFormData({...formData, township: e.target.value})} />
                  </div>
                  <Input placeholder="Full Address" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
                  <textarea 
                    className="w-full h-32 p-3 rounded-xl bg-surface border border-border focus:outline-none focus:ring-1 focus:ring-primary text-sm" 
                    placeholder="Delivery Instructions (Optional)" 
                    value={formData.instructions} 
                    onChange={e => setFormData({...formData, instructions: e.target.value})} 
                  />
                </div>
              </div>
            )}

            {step === 'review' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-serif">Review Order</h2>
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-surface border border-border">
                    <h3 className="text-sm font-bold uppercase mb-2">Delivery To</h3>
                    <p className="text-sm text-muted-foreground">{formData.name} ({formData.phone})</p>
                    <p className="text-sm text-muted-foreground">{formData.address}, {formData.township}, {formData.city}</p>
                  </div>
                  <div className="space-y-2">
                    {cartProducts.map(({ product, quantity }) => (
                      <div key={product.id} className="flex justify-between items-center text-sm p-2 border-b border-border/50">
                        <span>{quantity}x {product.name}</span>
                        <span className="font-bold">{formatUSD(resolveTier(product.priceTiers, quantity).unitPrice * quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 'payment' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-serif">Payment Method</h2>
                <div className="grid gap-4">
                  {[
                    { id: 'kbzpay', label: 'KBZPay', desc: 'Fast digital payment' },
                    { id: 'bank', label: 'Bank Transfer', desc: 'CB / AYA / KBZ Bank' },
                    { id: 'cod', label: 'Cash on Delivery', desc: 'Pay when you receive' },
                  ].map(method => (
                    <button 
                      key={method.id} 
                      onClick={() => setFormData({...formData, paymentMethod: method.id as any})}
                      className={cn(
                        "p-4 rounded-xl border text-left transition-colors",
                        formData.paymentMethod === method.id ? "bg-primary/5 border-primary" : "bg-surface border-border hover:border-muted"
                      )}
                    >
                      <div className="font-bold">{method.label}</div>
                      <div className="text-xs text-muted-foreground">{method.desc}</div>
                    </button>
                  ))}
                  {formData.paymentMethod !== 'cod' && (
                    <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 text-xs space-y-2 mt-4">
                      <p className="font-bold text-primary">Payment Details:</p>
                      <p>Account: UNITED 42 CO., LTD.</p>
                      <p>Number: 09 123 456 789 (KBZPay)</p>
                      <p className="italic text-muted-foreground mt-2 text-[10px]">Please take a screenshot of your successful transaction for the next step.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 'proof' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-serif">Upload Proof</h2>
                <div className="p-12 rounded-3xl border-2 border-dashed border-border bg-surface flex flex-col items-center gap-4 text-center">
                  <FileText className="h-12 w-12 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Select your payment screenshot or receipt</p>
                  <Button variant="outline" className="rounded-full">Select File</Button>
                  <p className="text-[10px] text-muted-foreground mt-4">Max size: 5MB (JPG, PNG)</p>
                </div>
              </div>
            )}

            {step === 'submit' && (
              <div className="space-y-6 flex flex-col items-center text-center py-12">
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Check className="h-10 w-10 text-primary" />
                </div>
                <h2 className="text-3xl font-serif">Almost there!</h2>
                <p className="text-muted-foreground">Click the button below to confirm your order.</p>
              </div>
            )}

            <div className="flex gap-4 pt-8">
              {currentStepIndex > 0 && step !== 'submit' && (
                <Button variant="outline" onClick={handleBack} className="rounded-full px-8 gap-2">
                  <ChevronLeft className="h-4 w-4" /> Back
                </Button>
              )}
              {step !== 'submit' ? (
                <Button onClick={handleNext} className="flex-1 rounded-full h-12 text-md font-bold gap-2">
                  Continue <ChevronRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button onClick={handleSubmit} className="flex-1 rounded-full h-12 text-md font-bold">
                  Place Order
                </Button>
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-32 p-8 rounded-3xl bg-surface border border-border space-y-6">
              <h2 className="text-xl font-serif">Order Summary</h2>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Items ({items.length})</span>
                  <span className="font-bold">{formatUSD(cartSubtotalUSD)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Delivery</span>
                  <span className="font-bold text-primary">Free</span>
                </div>
                <div className="pt-4 border-t border-border flex justify-between items-end">
                  <span className="text-sm font-bold uppercase">Total</span>
                  <div className="text-right">
                    <div className="text-2xl font-serif font-bold text-primary">{formatUSD(cartSubtotalUSD)}</div>
                    <div className="text-xs text-muted-foreground">{formatMMK(cartSubtotalUSD)}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
