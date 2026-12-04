import { createFileRoute, Outlet, redirect, useRouterState } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useSuspenseQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { getCart } from "@/lib/cart.functions";
import { formatMMK } from "@/lib/commerce.server";
import { getProfile } from "@/lib/auth.functions";
import { getAddresses, createOrder } from "@/lib/checkout.functions";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  CreditCard,
  CheckCircle2,
  Map as MapIcon,
  ShieldCheck,
  AlertTriangle,
  Loader2,
  Trash2,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "@tanstack/react-router";
import { AddAddressDialog } from "@/components/account/AddAddressDialog";
import { LocationMap } from "@/components/checkout/LocationMap";
import { PaymentProofUpload } from "@/components/commerce/PaymentProofUpload";
import { ensureOrderPayment, getOwnerPaymentDetails } from "@/lib/payments.functions";
import { isPaymentMethodConfigured } from "@/lib/payment-settings";

export const Route = createFileRoute("/_authenticated/checkout")({
  loader: async ({ context, location }) => {
    const [cart, addresses] = await Promise.all([
      context.queryClient.ensureQueryData({
        queryKey: ["cart"],
        queryFn: () => getCart(),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["addresses"],
        queryFn: () => getAddresses(),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ["profile"],
        queryFn: () => getProfile(),
      }),
    ]);

    if (
      (!cart || cart.cart_items.length === 0) &&
      !location.pathname.startsWith("/checkout/success/")
    ) {
      throw redirect({ to: "/cart" });
    }

    return { cart, addresses };
  },
  head: () => ({
    meta: [
      { title: "Checkout | UNITED 42 Secure Purchase" },
      {
        name: "description",
        content:
          "Securely complete your purchase of premium international spirits at UNITED 42. Support for KBZ Pay and bank transfers in Myanmar.",
      },
      { property: "og:title", content: "Checkout | UNITED 42" },
      {
        property: "og:description",
        content: "Securely complete your purchase of premium international spirits at UNITED 42.",
      },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CheckoutPage,
});

type CheckoutStep = "info" | "address" | "map" | "payment" | "review" | "proof";

function CheckoutPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isOrderSuccessRoute = useRouterState({
    select: (state) => state.location.pathname.startsWith("/checkout/success/"),
  });
  const [step, setStep] = useState<CheckoutStep>("info");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"kbz_pay" | "bank_transfer">("kbz_pay");
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: 16.8661,
    lng: 96.1951,
  });
  const [placedOrder, setPlacedOrder] = useState<{
    orderId: string;
    orderNumber: string;
    paymentId: string | null;
  } | null>(null);
  const [proofUploaded, setProofUploaded] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [paymentSetupError, setPaymentSetupError] = useState<string | null>(null);
  const [isRetryingPaymentSetup, setIsRetryingPaymentSetup] = useState(false);

  const { data: cart } = useSuspenseQuery({
    queryKey: ["cart"],
    queryFn: () => getCart(),
  });

  const { data: addresses } = useSuspenseQuery({
    queryKey: ["addresses"],
    queryFn: () => getAddresses(),
  });

  const { data: profile } = useSuspenseQuery({
    queryKey: ["profile"],
    queryFn: () => getProfile(),
  });

  const {
    data: ownerPayment,
    isLoading: isPaymentSettingsLoading,
    error: paymentSettingsError,
  } = useQuery({
    queryKey: ["owner-payment-details"],
    queryFn: () => getOwnerPaymentDetails(),
  });

  const availablePaymentMethods = useMemo(
    () =>
      (["kbz_pay", "bank_transfer"] as const).filter((method) =>
        isPaymentMethodConfigured(method, ownerPayment),
      ),
    [ownerPayment],
  );
  const paymentMethodAllowed = availablePaymentMethods.includes(paymentMethod);

  useEffect(() => {
    if (
      !isPaymentSettingsLoading &&
      availablePaymentMethods.length > 0 &&
      !availablePaymentMethods.includes(paymentMethod)
    ) {
      const fallbackMethod = availablePaymentMethods[0];
      if (fallbackMethod) setPaymentMethod(fallbackMethod);
    }
  }, [availablePaymentMethods, isPaymentSettingsLoading, paymentMethod]);

  const attachPaymentRecord = async (orderId: string) => {
    setPaymentSetupError(null);
    try {
      const payment = await ensureOrderPayment({ data: { orderId } });
      setPlacedOrder((current) =>
        current?.orderId === orderId ? { ...current, paymentId: payment.paymentId } : current,
      );
      return true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not prepare payment for this order";
      setPaymentSetupError(message);
      return false;
    }
  };

  const handleCreateOrder = async () => {
    if (!selectedAddressId) {
      toast.error("Please select a delivery address");
      return;
    }
    if (isPaymentSettingsLoading || paymentSettingsError || !paymentMethodAllowed) {
      toast.error("The selected payment method is not configured yet. Please contact the store.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await createOrder({
        data: {
          addressId: selectedAddressId,
          paymentMethod,
          latitude: coords.lat,
          longitude: coords.lng,
        },
      });
      setPlacedOrder({
        orderId: result.orderId,
        orderNumber: result.orderNumber,
        paymentId: null,
      });
      setStep("proof");
      if (result.cartCleared) {
        queryClient.setQueriesData({ queryKey: ["cart"] }, (current) =>
          current ? { ...current, cart_items: [], total: 0, totalMmk: 0 } : current,
        );
      }
      await queryClient.invalidateQueries({ queryKey: ["cart"] });

      for (const warning of result.warnings) toast.warning(warning);

      const paymentReady = await attachPaymentRecord(result.orderId);
      if (paymentReady) {
        toast.success("Order created. Please upload your payment proof.");
        await navigate({
          to: "/checkout/success/$orderId",
          params: { orderId: result.orderNumber },
        });
      } else {
        toast.error(
          `Order ${result.orderNumber} was created, but payment setup failed. Retry payment setup below; do not place the order again.`,
        );
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create order");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetryPaymentSetup = async () => {
    if (!placedOrder) return;
    setIsRetryingPaymentSetup(true);
    const paymentReady = await attachPaymentRecord(placedOrder.orderId);
    if (paymentReady) {
      toast.success("Payment is ready. You can upload your proof.");
      await navigate({
        to: "/checkout/success/$orderId",
        params: { orderId: placedOrder.orderNumber },
      });
    } else {
      toast.error("Payment setup is still unavailable. Do not place the order again.");
    }
    setIsRetryingPaymentSetup(false);
  };

  const handleConfirmPayment = () => {
    if (!proofUploaded) {
      toast.error("Please upload your payment proof first");
      return;
    }
    setOrderConfirmed(true);
  };

  const steps: { key: CheckoutStep; label: string }[] = [
    { key: "info", label: "Customer" },
    { key: "address", label: "Delivery" },
    { key: "map", label: "Location" },
    { key: "payment", label: "Payment" },
    { key: "review", label: "Review" },
    { key: "proof", label: "Payment Proof" },
  ];

  if (isOrderSuccessRoute) return <Outlet />;

  return (
    <div className="container mx-auto px-4 py-20 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-5xl font-serif mb-12">Checkout</h1>

        {/* Stepper */}
        <div className="mb-16 flex items-center justify-between max-w-2xl mx-auto relative">
          <div className="absolute top-1/2 left-0 w-full h-[1px] bg-border -z-10" />
          {steps.map((s, i) => (
            <div key={s.key} className="flex flex-col items-center gap-2">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                  step === s.key
                    ? "bg-accent border-accent text-accent-foreground scale-110 shadow-[0_0_20px_rgba(202,138,4,0.3)]"
                    : steps.findIndex((x) => x.key === step) > i
                      ? "bg-primary border-primary text-primary-foreground"
                      : "bg-background border-border text-muted-foreground"
                }`}
              >
                {steps.findIndex((x) => x.key === step) > i ? (
                  <CheckCircle2 className="h-6 w-6" />
                ) : (
                  <span className="font-serif font-bold">{i + 1}</span>
                )}
              </div>
              <span
                className={`text-[10px] font-bold uppercase tracking-widest ${
                  step === s.key ? "text-accent" : "text-muted-foreground"
                }`}
              >
                {s.label}
              </span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <div className="rounded-2xl border border-border/40 bg-card/30 p-8 backdrop-blur-sm min-h-[400px]">
              {/* Step: Info */}
              {step === "info" && (
                <div className="space-y-8 animate-in fade-in duration-500">
                  <h2 className="text-3xl font-serif flex items-center gap-3">
                    Customer Information
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-widest text-muted-foreground">
                        Full Name
                      </label>
                      <input
                        type="text"
                        readOnly
                        defaultValue={profile?.full_name || ""}
                        className="w-full bg-background/50 border border-border/50 rounded-lg px-4 py-3 focus:outline-none focus:ring-1 focus:ring-accent/50"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-widest text-muted-foreground">
                        Phone Number
                      </label>
                      <input
                        type="text"
                        readOnly
                        defaultValue={profile?.phone || ""}
                        className="w-full bg-background/50 border border-border/50 rounded-lg px-4 py-3 focus:outline-none focus:ring-1 focus:ring-accent/50"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end pt-8">
                    <button
                      onClick={() => setStep("address")}
                      className="flex items-center gap-2 rounded-xl bg-accent px-8 py-3 font-serif font-bold text-accent-foreground transition-all hover:bg-accent/90"
                    >
                      Continue to Delivery
                      <ArrowRight className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step: Address */}
              {step === "address" && (
                <div className="space-y-8 animate-in fade-in duration-500">
                  <div className="flex items-center justify-between">
                    <h2 className="text-3xl font-serif flex items-center gap-3">
                      <MapPin className="h-8 w-8 text-accent" />
                      Delivery Address
                    </h2>
                    <AddAddressDialog
                      onCreated={(id) => setSelectedAddressId(id)}
                      trigger={
                        <button className="text-xs uppercase tracking-widest text-accent flex items-center gap-2 hover:opacity-80 transition-opacity">
                          <Plus className="h-4 w-4" /> Add New
                        </button>
                      }
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {addresses.length > 0 ? (
                      addresses.map((addr) => (
                        <div
                          key={addr.id}
                          onClick={() => setSelectedAddressId(addr.id)}
                          className={`p-6 rounded-xl border transition-all cursor-pointer relative group ${
                            selectedAddressId === addr.id
                              ? "bg-accent/5 border-accent shadow-[0_0_15px_rgba(202,138,4,0.1)]"
                              : "bg-background/40 border-border/50 hover:border-accent/30"
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <p className="font-bold">{addr.full_name}</p>
                              <p className="text-sm text-muted-foreground">{addr.phone}</p>
                              <p className="text-sm mt-2">
                                {addr.address_line1}, {addr.city}
                              </p>
                            </div>
                            {selectedAddressId === addr.id && (
                              <CheckCircle2 className="h-6 w-6 text-accent" />
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="py-12 text-center space-y-4">
                        <MapPin className="h-12 w-12 text-muted-foreground/30 mx-auto" />
                        <p className="text-muted-foreground">No saved addresses found.</p>
                        <AddAddressDialog
                          onCreated={(id) => setSelectedAddressId(id)}
                          trigger={
                            <button className="px-6 py-2 border border-accent text-accent rounded-full text-sm font-bold uppercase tracking-widest">
                              Add Address
                            </button>
                          }
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between pt-8">
                    <button
                      onClick={() => setStep("info")}
                      className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
                    >
                      <ArrowLeft className="h-5 w-5" /> Back
                    </button>
                    <button
                      onClick={() => setStep("map")}
                      className="flex items-center gap-2 rounded-xl bg-accent px-8 py-3 font-serif font-bold text-accent-foreground transition-all hover:bg-accent/90"
                    >
                      Continue to Location
                      <ArrowRight className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step: Map */}
              {step === "map" && (
                <div className="space-y-8 animate-in fade-in duration-500">
                  <h2 className="text-3xl font-serif flex items-center gap-3">
                    <MapIcon className="h-8 w-8 text-accent" />
                    Precise Location
                  </h2>

                  <p className="text-sm text-muted-foreground">
                    Click on the map or drag the pin to mark your exact delivery point. This helps
                    our riders find you.
                  </p>

                  <LocationMap
                    lat={coords.lat}
                    lng={coords.lng}
                    onChange={(lat, lng) => setCoords({ lat, lng })}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-widest text-muted-foreground">
                        Latitude
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={coords.lat.toFixed(6)}
                        className="w-full bg-background/50 border border-border/50 rounded-lg px-4 py-3 text-muted-foreground"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-widest text-muted-foreground">
                        Longitude
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={coords.lng.toFixed(6)}
                        className="w-full bg-background/50 border border-border/50 rounded-lg px-4 py-3 text-muted-foreground"
                      />
                    </div>
                  </div>

                  <div className="flex justify-between pt-8">
                    <button
                      onClick={() => setStep("address")}
                      className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
                    >
                      <ArrowLeft className="h-5 w-5" /> Back
                    </button>
                    <button
                      onClick={() => setStep("payment")}
                      className="flex items-center gap-2 rounded-xl bg-accent px-8 py-3 font-serif font-bold text-accent-foreground transition-all hover:bg-accent/90"
                    >
                      Continue to Payment
                      <ArrowRight className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step: Payment */}
              {step === "payment" && (
                <div className="space-y-8 animate-in fade-in duration-500">
                  <h2 className="text-3xl font-serif flex items-center gap-3">
                    <CreditCard className="h-8 w-8 text-accent" />
                    Payment Method
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {availablePaymentMethods.includes("kbz_pay") && (
                      <div
                        onClick={() => setPaymentMethod("kbz_pay")}
                        className={`p-6 rounded-2xl border transition-all cursor-pointer flex flex-col items-center gap-4 text-center ${
                          paymentMethod === "kbz_pay"
                            ? "bg-accent/5 border-accent shadow-[0_0_15px_rgba(202,138,4,0.1)]"
                            : "bg-background/40 border-border/50 hover:border-accent/30"
                        }`}
                      >
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center ${
                            paymentMethod === "kbz_pay"
                              ? "bg-accent text-accent-foreground"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          <span className="font-bold">K</span>
                        </div>
                        <div>
                          <p className="font-bold text-lg">KBZ Pay</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Manual verification via screenshot
                          </p>
                        </div>
                        {paymentMethod === "kbz_pay" && (
                          <CheckCircle2 className="h-5 w-5 text-accent" />
                        )}
                      </div>
                    )}

                    {availablePaymentMethods.includes("bank_transfer") && (
                      <div
                        onClick={() => setPaymentMethod("bank_transfer")}
                        className={`p-6 rounded-2xl border transition-all cursor-pointer flex flex-col items-center gap-4 text-center ${
                          paymentMethod === "bank_transfer"
                            ? "bg-accent/5 border-accent shadow-[0_0_15px_rgba(202,138,4,0.1)]"
                            : "bg-background/40 border-border/50 hover:border-accent/30"
                        }`}
                      >
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center ${
                            paymentMethod === "bank_transfer"
                              ? "bg-accent text-accent-foreground"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          <CreditCard className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="font-bold text-lg">Bank Transfer</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Direct deposit to corporate account
                          </p>
                        </div>
                        {paymentMethod === "bank_transfer" && (
                          <CheckCircle2 className="h-5 w-5 text-accent" />
                        )}
                      </div>
                    )}
                  </div>

                  <div className="p-6 rounded-xl border border-accent/20 bg-accent/5 flex gap-4">
                    <AlertTriangle className="h-6 w-6 text-accent shrink-0" />
                    <p className="text-xs text-muted-foreground italic">
                      All payments require manual verification by our staff. You will be asked to
                      upload a transfer screenshot after placing your order.
                    </p>
                  </div>

                  {isPaymentSettingsLoading ? (
                    <p className="text-sm text-muted-foreground">
                      Checking payment availability...
                    </p>
                  ) : paymentSettingsError ? (
                    <div
                      role="alert"
                      className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
                    >
                      Could not load payment settings: {paymentSettingsError.message}
                    </div>
                  ) : availablePaymentMethods.length === 0 ? (
                    <div
                      role="alert"
                      className="rounded-xl border border-accent/30 bg-accent/5 p-4 text-sm"
                    >
                      No payment method is currently available.{" "}
                      <a
                        href="viber://chat?number=%2B9595092762"
                        className="font-semibold text-accent underline"
                      >
                        Contact us on Viber to complete your order.
                      </a>
                    </div>
                  ) : !paymentMethodAllowed ? (
                    <p role="alert" className="text-sm text-destructive">
                      The selected payment method is unavailable.
                    </p>
                  ) : null}

                  <div className="flex justify-between pt-8">
                    <button
                      onClick={() => setStep("map")}
                      className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
                    >
                      <ArrowLeft className="h-5 w-5" /> Back
                    </button>
                    <button
                      onClick={() => setStep("review")}
                      disabled={
                        isPaymentSettingsLoading ||
                        Boolean(paymentSettingsError) ||
                        !paymentMethodAllowed
                      }
                      className="flex items-center gap-2 rounded-xl bg-accent px-8 py-3 font-serif font-bold text-accent-foreground transition-all hover:bg-accent/90"
                    >
                      Review Order
                      <ArrowRight className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step: Review */}
              {step === "review" && (
                <div className="space-y-8 animate-in fade-in duration-500">
                  <h2 className="text-3xl font-serif">Order Review</h2>

                  <div className="space-y-6">
                    <div className="p-6 rounded-xl border border-border/50 bg-background/20 space-y-4">
                      <div className="flex items-center justify-between border-b border-border/30 pb-4">
                        <span className="text-xs uppercase tracking-widest text-muted-foreground">
                          Delivery To
                        </span>
                        <button
                          onClick={() => setStep("address")}
                          className="text-[10px] text-accent font-bold uppercase"
                        >
                          Change
                        </button>
                      </div>
                      <div className="text-sm">
                        {addresses.find((a) => a.id === selectedAddressId) ? (
                          <>
                            <p className="font-bold">
                              {addresses.find((a) => a.id === selectedAddressId)?.full_name}
                            </p>
                            <p className="text-muted-foreground">
                              {addresses.find((a) => a.id === selectedAddressId)?.address_line1}
                            </p>
                            <p className="text-muted-foreground">
                              {addresses.find((a) => a.id === selectedAddressId)?.city}
                            </p>
                          </>
                        ) : (
                          <p className="text-destructive">Please select an address</p>
                        )}
                      </div>
                    </div>

                    <div className="p-6 rounded-xl border border-border/50 bg-background/20 space-y-4">
                      <div className="flex items-center justify-between border-b border-border/30 pb-4">
                        <span className="text-xs uppercase tracking-widest text-muted-foreground">
                          Payment Method
                        </span>
                        <button
                          onClick={() => setStep("payment")}
                          className="text-[10px] text-accent font-bold uppercase"
                        >
                          Change
                        </button>
                      </div>
                      <div className="text-sm font-bold flex items-center gap-2">
                        {paymentMethod === "kbz_pay" ? "KBZ Pay" : "Bank Transfer"}
                        <CheckCircle2 className="h-4 w-4 text-accent" />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-xs uppercase tracking-widest text-muted-foreground px-1">
                        Order Items
                      </h3>
                      <div className="space-y-3">
                        {cart?.cart_items.map((item) => (
                          <div
                            key={item.id}
                            className="flex justify-between items-center p-4 rounded-xl border border-border/30 bg-background/20"
                          >
                            <div className="flex flex-col">
                              <span className="font-serif text-lg">{item.product.name}</span>
                              <span className="text-[10px] text-muted-foreground italic uppercase">
                                {item.purchasing_mode} · {item.quantity} units
                              </span>
                            </div>
                            <span className="font-serif font-bold">
                              {formatMMK(item.subtotalMmk)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {!paymentMethodAllowed && (
                    <div
                      role="alert"
                      className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
                    >
                      The selected payment details are not configured. Return to Payment or contact
                      the store owner before placing this order.
                    </div>
                  )}

                  <div className="flex justify-between pt-8">
                    <button
                      onClick={() => setStep("payment")}
                      className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
                      disabled={isSubmitting}
                    >
                      <ArrowLeft className="h-5 w-5" /> Back
                    </button>
                    <button
                      onClick={handleCreateOrder}
                      disabled={
                        isSubmitting ||
                        !selectedAddressId ||
                        isPaymentSettingsLoading ||
                        Boolean(paymentSettingsError) ||
                        !paymentMethodAllowed
                      }
                      className="flex items-center gap-2 rounded-xl bg-accent px-12 py-4 font-serif text-xl font-bold text-accent-foreground transition-all hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed group"
                    >
                      {isSubmitting ? (
                        <Loader2 className="h-6 w-6 animate-spin" />
                      ) : (
                        <>
                          Place Order
                          <ArrowRight className="h-6 w-6 group-hover:translate-x-1 transition-transform" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Step: Payment Proof */}
              {step === "proof" && placedOrder && (
                <div className="space-y-8 animate-in fade-in duration-500">
                  {orderConfirmed ? (
                    <div className="text-center space-y-6 py-10">
                      <div className="mx-auto h-20 w-20 rounded-full bg-accent/10 flex items-center justify-center">
                        <CheckCircle2 className="h-10 w-10 text-accent" />
                      </div>
                      <h2 className="text-3xl font-serif">Your order has been placed</h2>
                      <p className="text-muted-foreground max-w-md mx-auto">
                        Your order{" "}
                        <span className="text-accent font-bold">{placedOrder.orderNumber}</span>{" "}
                        will be processed soon after the owner confirms your payment.
                      </p>
                      <button
                        onClick={() =>
                          navigate({
                            to: "/account/orders/$orderId",
                            params: { orderId: placedOrder.orderNumber },
                          })
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-accent px-8 py-3 font-serif font-bold text-accent-foreground transition-all hover:bg-accent/90"
                      >
                        View Order
                        <ArrowRight className="h-5 w-5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <h2 className="text-3xl font-serif flex items-center gap-3">
                        <CreditCard className="h-8 w-8 text-accent" />
                        Upload Payment Proof
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        Order{" "}
                        <span className="text-accent font-bold">{placedOrder.orderNumber}</span> —
                        transfer the total amount via{" "}
                        {paymentMethod === "kbz_pay" ? "KBZ Pay" : "Bank Transfer"}, then upload
                        your screenshot below.
                      </p>

                      <div className="rounded-2xl border border-accent/30 bg-accent/5 p-6 space-y-4">
                        <h3 className="font-serif text-xl text-accent">
                          {paymentMethod === "kbz_pay"
                            ? "KBZ Pay Details"
                            : "Bank Transfer Details"}
                        </h3>
                        {paymentMethod === "kbz_pay" ? (
                          isPaymentMethodConfigured("kbz_pay", ownerPayment) &&
                          ownerPayment?.kbz ? (
                            <div className="grid gap-6 md:grid-cols-[1fr_auto] items-start">
                              <dl className="space-y-3 text-sm">
                                {ownerPayment.kbz.account_name && (
                                  <div className="flex justify-between gap-6">
                                    <dt className="text-muted-foreground uppercase text-[10px] tracking-widest">
                                      Account Name
                                    </dt>
                                    <dd className="font-bold">{ownerPayment.kbz.account_name}</dd>
                                  </div>
                                )}
                                {ownerPayment.kbz.phone_number && (
                                  <div className="flex justify-between gap-6">
                                    <dt className="text-muted-foreground uppercase text-[10px] tracking-widest">
                                      KBZ Pay Number
                                    </dt>
                                    <dd className="font-bold">{ownerPayment.kbz.phone_number}</dd>
                                  </div>
                                )}
                                {ownerPayment.kbz.account_number && (
                                  <div className="flex justify-between gap-6">
                                    <dt className="text-muted-foreground uppercase text-[10px] tracking-widest">
                                      Account Number
                                    </dt>
                                    <dd className="font-bold">{ownerPayment.kbz.account_number}</dd>
                                  </div>
                                )}
                                {ownerPayment.kbz.merchant_id && (
                                  <div className="flex justify-between gap-6">
                                    <dt className="text-muted-foreground uppercase text-[10px] tracking-widest">
                                      Merchant ID
                                    </dt>
                                    <dd className="font-bold">{ownerPayment.kbz.merchant_id}</dd>
                                  </div>
                                )}
                                {ownerPayment.kbz.merchant_name && (
                                  <div className="flex justify-between gap-6">
                                    <dt className="text-muted-foreground uppercase text-[10px] tracking-widest">
                                      Merchant
                                    </dt>
                                    <dd className="font-bold">{ownerPayment.kbz.merchant_name}</dd>
                                  </div>
                                )}
                                {ownerPayment.kbz.instructions && (
                                  <p className="text-xs text-muted-foreground whitespace-pre-line pt-2">
                                    {ownerPayment.kbz.instructions}
                                  </p>
                                )}
                              </dl>
                              {ownerPayment.kbz.qr_code_url && (
                                <img
                                  src={ownerPayment.kbz.qr_code_url}
                                  alt="KBZ Pay QR code for UNITED 42"
                                  loading="lazy"
                                  className="h-40 w-40 rounded-xl border border-border/40 object-contain bg-background p-2"
                                />
                              )}
                            </div>
                          ) : (
                            <p className="text-sm text-muted-foreground italic">
                              Payment details are not configured yet. Please contact us for payment
                              instructions.
                            </p>
                          )
                        ) : isPaymentMethodConfigured("bank_transfer", ownerPayment) &&
                          ownerPayment?.bank ? (
                          <dl className="space-y-3 text-sm">
                            {ownerPayment.bank.bank_name && (
                              <div className="flex justify-between gap-6">
                                <dt className="text-muted-foreground uppercase text-[10px] tracking-widest">
                                  Bank
                                </dt>
                                <dd className="font-bold">{ownerPayment.bank.bank_name}</dd>
                              </div>
                            )}
                            {ownerPayment.bank.account_name && (
                              <div className="flex justify-between gap-6">
                                <dt className="text-muted-foreground uppercase text-[10px] tracking-widest">
                                  Account Name
                                </dt>
                                <dd className="font-bold">{ownerPayment.bank.account_name}</dd>
                              </div>
                            )}
                            {ownerPayment.bank.account_number && (
                              <div className="flex justify-between gap-6">
                                <dt className="text-muted-foreground uppercase text-[10px] tracking-widest">
                                  Account Number
                                </dt>
                                <dd className="font-bold">{ownerPayment.bank.account_number}</dd>
                              </div>
                            )}
                            {ownerPayment.bank.branch && (
                              <div className="flex justify-between gap-6">
                                <dt className="text-muted-foreground uppercase text-[10px] tracking-widest">
                                  Branch
                                </dt>
                                <dd className="font-bold">{ownerPayment.bank.branch}</dd>
                              </div>
                            )}
                            {ownerPayment.bank.instructions && (
                              <p className="text-xs text-muted-foreground whitespace-pre-line pt-2">
                                {ownerPayment.bank.instructions}
                              </p>
                            )}
                          </dl>
                        ) : (
                          <p className="text-sm text-muted-foreground italic">
                            Bank transfer details are not configured yet. Please contact us for
                            payment instructions.
                          </p>
                        )}
                      </div>

                      {isPaymentSettingsLoading ? (
                        <p className="text-sm text-muted-foreground">
                          Loading payment instructions...
                        </p>
                      ) : paymentSettingsError ? (
                        <p role="alert" className="text-sm text-destructive">
                          Could not load payment instructions: {paymentSettingsError.message}
                        </p>
                      ) : !paymentMethodAllowed ? (
                        <p role="alert" className="text-sm text-destructive">
                          Payment instructions are unavailable. Contact the store before
                          transferring money.
                        </p>
                      ) : placedOrder.paymentId ? (
                        <PaymentProofUpload
                          paymentId={placedOrder.paymentId}
                          orderId={placedOrder.orderId}
                          onSuccess={() => setProofUploaded(true)}
                        />
                      ) : (
                        <div
                          role="alert"
                          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 space-y-3"
                        >
                          <p className="text-sm text-destructive">
                            Payment setup failed:{" "}
                            {paymentSetupError ||
                              "No payment record is available for this order yet."}
                          </p>
                          <button
                            type="button"
                            onClick={handleRetryPaymentSetup}
                            disabled={isRetryingPaymentSetup}
                            className="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-accent-foreground disabled:opacity-50"
                          >
                            {isRetryingPaymentSetup ? "Retrying..." : "Retry payment setup"}
                          </button>
                        </div>
                      )}

                      <div className="flex justify-end pt-4">
                        <button
                          onClick={handleConfirmPayment}
                          disabled={!proofUploaded}
                          className="flex items-center gap-2 rounded-xl bg-accent px-10 py-4 font-serif text-lg font-bold text-accent-foreground transition-all hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Confirm Payment
                          <ArrowRight className="h-5 w-5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Summary */}
          <div className="space-y-8">
            <div className="rounded-2xl border border-border/40 bg-card/30 p-8 backdrop-blur-sm sticky top-24">
              <h2 className="mb-8 font-serif text-3xl">Order Summary</h2>

              <div className="space-y-4 text-sm font-sans">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="text-primary font-bold">{formatMMK(cart?.totalMmk ?? 0)}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-accent/5 rounded-xl border border-accent/20 my-4">
                  <div>
                    <span className="block text-[10px] font-bold text-accent uppercase tracking-[0.2em] mb-1">
                      Total in MMK
                    </span>
                    <span className="text-2xl font-serif text-accent font-bold">
                      {formatMMK(cart?.totalMmk ?? 0)}
                    </span>
                  </div>
                </div>

                <div className="my-6 h-[1px] bg-border/30" />

                <div className="flex justify-between text-xl font-bold">
                  <span className="font-serif">Total</span>
                  <div className="text-right">
                    <span className="text-accent font-serif">{formatMMK(cart?.totalMmk ?? 0)}</span>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">
                      Free Delivery
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 space-y-4">
                <div className="flex gap-3 text-xs text-muted-foreground">
                  <ShieldCheck className="h-5 w-5 text-accent shrink-0" />
                  <p>Authenticity guaranteed on all premium spirits and wines.</p>
                </div>
                <div className="flex gap-3 text-xs text-muted-foreground">
                  <CreditCard className="h-5 w-5 text-accent shrink-0" />
                  <p>Multiple secure payment options supported in Myanmar.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
