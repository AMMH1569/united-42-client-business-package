import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCart } from "@/lib/cart";
import { useOrders } from "@/lib/orders";
import { useProfile } from "@/lib/profile";
import { settings } from "@/data/settings";
import { useState } from "react";
import { toast } from "sonner";
import { CreditCard, Truck, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";


export const Route = createFileRoute("/checkout")({
  component: CheckoutPage,
});

function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const addOrder = useOrders((state) => state.addOrder);
  const { name, phone, address, updateProfile } = useProfile();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ name: name || "", phone: phone || "", address: address || "" });
  const [deliveryMethod, setDeliveryMethod] = useState(settings.deliveryMethods[0]?.id || "express");
  const [paymentMethod, setPaymentMethod] = useState(settings.paymentMethods[0]?.id || "kpay");


  const sub = subtotal();
  const deliveryMethodObj = settings.deliveryMethods.find((m) => m.id === deliveryMethod);
  const deliveryFee = deliveryMethodObj ? deliveryMethodObj.price : 0;
  const total = sub + deliveryFee;



  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.phone || !formData.address) {
      toast.error("Please fill in all delivery details");
      return;
    }

    const orderId = addOrder({
      items,
      subtotal: sub,
      deliveryFee,
      total,
      customer: formData,
      paymentMethod,
      deliveryMethod,
    });

    // Save profile for future guest checkouts
    updateProfile(formData);
    
    clearCart();
    toast.success("Order placed successfully!");
    navigate({ to: "/order-confirmation/$orderId", params: { orderId } });

  };

  if (items.length === 0) {
    navigate({ to: "/cart" });
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-12 md:py-24">
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-16">
        {/* Checkout Form */}
        <div className="lg:w-2/3 space-y-12">
          <div className="space-y-4">
            <h1 className="text-4xl font-serif font-bold">Secure Checkout</h1>
            <p className="text-muted-foreground uppercase tracking-[0.2em] text-xs">Guest Checkout • No Account Required</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-12">
            {/* Delivery Details */}
            <div className="space-y-6">
              <h2 className="text-xl font-serif font-bold flex items-center gap-2">
                <Truck className="w-5 h-5 text-primary" />
                Delivery Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Full Name</label>
                  <input 
                    type="text" 
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-md focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Phone Number</label>
                  <input 
                    type="tel" 
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-md focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Delivery Address</label>
                  <textarea 
                    required
                    rows={3}
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-md focus:outline-none focus:border-primary resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Delivery Method */}
            <div className="space-y-6">
              <h2 className="text-xl font-serif font-bold">Delivery Method</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {settings.deliveryMethods.map((method) => (
                  <label 
                    key={method.id}
                    className={cn(
                      "p-6 rounded-xl border cursor-pointer transition-all",
                      deliveryMethod === method.id ? "bg-primary/10 border-primary" : "bg-white/5 border-white/5 hover:border-white/20"
                    )}
                  >
                    <input 
                      type="radio" 
                      className="hidden" 
                      name="delivery" 
                      value={method.id}
                      checked={deliveryMethod === method.id}
                      onChange={() => setDeliveryMethod(method.id)}
                    />
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-bold uppercase tracking-widest text-sm">{method.name}</p>
                        <p className="text-xs text-muted-foreground">Estimated arrival: {method.id === 'express' ? '1 day' : '2-3 days'}</p>
                      </div>
                      <p className="font-bold text-primary">{method.price.toLocaleString()} Ks</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Payment Method */}
            <div className="space-y-6">
              <h2 className="text-xl font-serif font-bold flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" />
                Payment Method
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {settings.paymentMethods.map((method) => (
                  <label 
                    key={method.id}
                    className={cn(
                      "p-6 rounded-xl border cursor-pointer transition-all text-center",
                      paymentMethod === method.id ? "bg-primary/10 border-primary" : "bg-white/5 border-white/5 hover:border-white/20"
                    )}
                  >
                    <input 
                      type="radio" 
                      className="hidden" 
                      name="payment" 
                      value={method.id}
                      checked={paymentMethod === method.id}
                      onChange={() => setPaymentMethod(method.id)}
                    />
                    <p className="font-bold uppercase tracking-widest text-[10px]">{method.name}</p>
                  </label>
                ))}
              </div>
            </div>

            <button 
              type="submit"
              className="w-full py-6 bg-primary text-primary-foreground font-bold uppercase tracking-[0.3em] rounded-xl hover:opacity-90 transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
            >
              Complete Order
            </button>
          </form>
        </div>

        {/* Order Review */}
        <div className="lg:w-1/3">
          <div className="sticky top-32 p-8 premium-card rounded-2xl space-y-8">
            <h2 className="text-2xl font-serif font-bold">Review Order</h2>
            
            <div className="space-y-6">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <div className="w-12 h-16 rounded overflow-hidden shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-grow space-y-1">
                    <p className="text-[10px] font-bold truncate max-w-[150px]">{item.name}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">{item.quantity} × {item.price.toLocaleString()} Ks</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 pt-6 border-t border-white/10 text-[10px] uppercase tracking-widest">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{sub.toLocaleString()} Ks</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery</span>
                <span>{deliveryFee.toLocaleString()} Ks</span>
              </div>
              <div className="pt-4 border-t border-white/10 flex justify-between text-lg font-bold normal-case tracking-normal">
                <span>Total</span>
                <span className="text-primary">{total.toLocaleString()} Ks</span>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-primary/5 rounded-lg border border-primary/10">
              <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
              <p className="text-[10px] text-muted-foreground leading-relaxed">
                Your order is protected by our authenticity guarantee. Payment is secured via authorized providers.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
