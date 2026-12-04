import { useSuspenseQuery, useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
  getKBZPaySettings,
  updateKBZPaySettings,
  getBankTransferSettings,
  updateBankTransferSettings,
} from "@/lib/payments.functions";
import {
  Save,
  Settings,
  Info,
  Smartphone,
  Hash,
  User,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import {
  getPaymentMethodMissingFields,
  type BankTransferDetails,
  type KbzPayDetails,
} from "@/lib/payment-settings";

export const Route = createFileRoute("/_authenticated/admin/settings/kbz-pay")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["admin-kbz-settings"],
      queryFn: () => getKBZPaySettings(),
    });
    await context.queryClient.ensureQueryData({
      queryKey: ["admin-bank-settings"],
      queryFn: () => getBankTransferSettings(),
    });
  },
  head: () => ({
    meta: [{ title: "KBZ Pay Settings | Admin | UNITED 42" }],
  }),
  component: KBZPaySettingsPage,
});

function KBZPaySettingsPage() {
  const { data: initialData, refetch } = useSuspenseQuery({
    queryKey: ["admin-kbz-settings"],
    queryFn: () => getKBZPaySettings(),
  });

  const { data: initialBank, refetch: refetchBank } = useSuspenseQuery({
    queryKey: ["admin-bank-settings"],
    queryFn: () => getBankTransferSettings(),
  });

  const [bankData, setBankData] = useState<BankTransferDetails>({
    bank_name: initialBank?.bank_name || "",
    account_name: initialBank?.account_name || "",
    account_number: initialBank?.account_number || "",
    branch: initialBank?.branch || "",
    instructions: initialBank?.instructions || "",
    is_active: initialBank?.is_active ?? true,
  });
  const [paymentValidationError, setPaymentValidationError] = useState<string | null>(null);

  const bankMutation = useMutation({
    mutationFn: (data: BankTransferDetails) => updateBankTransferSettings({ data }),
    onSuccess: () => {
      toast.success("Bank transfer details updated");
      refetchBank();
    },
    onError: (error) => toast.error(error.message || "Failed to update bank details"),
  });

  const handleBankChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setBankData((prev) => ({ ...prev, [name]: value }));
  };

  const [formData, setFormData] = useState<KbzPayDetails>({
    merchant_name: initialData?.merchant_name || "",
    merchant_id: initialData?.merchant_id || "",
    account_name: initialData?.account_name || "",
    account_number: initialData?.account_number || "",
    phone_number: initialData?.phone_number || "",
    instructions: initialData?.instructions || "",
    qr_code_url: initialData?.qr_code_url || "",
    is_active: initialData?.is_active ?? true,
  });

  const updateMutation = useMutation({
    mutationFn: (data: KbzPayDetails) => updateKBZPaySettings({ data }),
    onSuccess: () => {
      toast.success("Settings updated successfully");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update settings");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const missing = formData.is_active
      ? getPaymentMethodMissingFields("kbz_pay", { kbz: formData, bank: null })
      : [];
    if (missing.length > 0) {
      setPaymentValidationError(`To activate KBZ Pay, provide: ${missing.join(", ")}.`);
      return;
    }
    setPaymentValidationError(null);
    updateMutation.mutate(formData);
  };

  const handleBankSubmit = () => {
    const missing = bankData.is_active
      ? getPaymentMethodMissingFields("bank_transfer", { kbz: null, bank: bankData })
      : [];
    if (missing.length > 0) {
      setPaymentValidationError(`To activate bank transfer, provide: ${missing.join(", ")}.`);
      return;
    }
    setPaymentValidationError(null);
    bankMutation.mutate(bankData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSwitchChange = (checked: boolean) => {
    setFormData((prev) => ({ ...prev, is_active: checked }));
  };

  const [isUploadingQr, setIsUploadingQr] = useState(false);

  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5MB");
      return;
    }

    setIsUploadingQr(true);
    try {
      const ext = file.name.split(".").pop() || "png";
      const path = `kbz-qr/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("payment-assets")
        .upload(path, file, { upsert: true, contentType: file.type });
      if (uploadError) throw uploadError;

      // Long-lived signed URL so customers can see the QR at checkout.
      const { data: signed, error: signError } = await supabase.storage
        .from("payment-assets")
        .createSignedUrl(path, 60 * 60 * 24 * 365 * 5);
      if (signError || !signed?.signedUrl)
        throw signError || new Error("Could not create image link");

      setFormData((prev) => ({ ...prev, qr_code_url: signed.signedUrl }));
      toast.success("QR image uploaded — press Save Settings to publish");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to upload image");
    } finally {
      setIsUploadingQr(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pt-32 pb-20 px-4 md:px-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-12 space-y-2">
          <div className="flex items-center gap-3 text-accent mb-2">
            <Settings className="h-5 w-5" />
            <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Configuration</span>
          </div>
          <h1 className="text-5xl font-serif">KBZ Pay Settings</h1>
          <p className="text-muted-foreground italic">
            Manage manual payment verification details for customers
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-8">
          {paymentValidationError && (
            <p
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
            >
              {paymentValidationError}
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Status & Basic Info */}
            <div className="md:col-span-2 p-8 rounded-2xl border border-border/40 bg-card/20 backdrop-blur-sm space-y-6">
              <div className="flex items-center justify-between pb-6 border-b border-border/20">
                <div className="space-y-1">
                  <h3 className="font-serif text-xl">Payment Status</h3>
                  <p className="text-xs text-muted-foreground italic">
                    Enable or disable KBZ Pay as a payment option
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="is_active"
                    checked={formData.is_active ?? false}
                    onCheckedChange={handleSwitchChange}
                  />
                  <Label
                    htmlFor="is_active"
                    className="text-xs font-bold uppercase tracking-widest cursor-pointer"
                  >
                    {formData.is_active ? "Active" : "Inactive"}
                  </Label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <User className="h-3 w-3" /> Merchant Name
                  </label>
                  <Input
                    name="merchant_name"
                    value={formData.merchant_name ?? ""}
                    onChange={handleChange}
                    placeholder="e.g., UNITED 42 CO., LTD."
                    className="h-12 bg-background/50 border-border/40"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Hash className="h-3 w-3" /> Merchant ID
                  </label>
                  <Input
                    name="merchant_id"
                    value={formData.merchant_id ?? ""}
                    onChange={handleChange}
                    placeholder="Enter your merchant ID"
                    className="h-12 bg-background/50 border-border/40"
                  />
                </div>
              </div>
            </div>

            {/* Individual Account Info */}
            <div className="p-8 rounded-2xl border border-border/40 bg-card/20 backdrop-blur-sm space-y-6">
              <h3 className="font-serif text-xl mb-4">Account Details</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Account Name
                  </label>
                  <Input
                    name="account_name"
                    value={formData.account_name ?? ""}
                    onChange={handleChange}
                    placeholder="Display name for account"
                    className="h-12 bg-background/50 border-border/40"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Account Number
                  </label>
                  <Input
                    name="account_number"
                    value={formData.account_number ?? ""}
                    onChange={handleChange}
                    className="h-12 bg-background/50 border-border/40"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Smartphone className="h-3 w-3" /> Phone Number
                  </label>
                  <Input
                    name="phone_number"
                    value={formData.phone_number ?? ""}
                    onChange={handleChange}
                    placeholder="09..."
                    className="h-12 bg-background/50 border-border/40"
                  />
                </div>
              </div>
            </div>

            {/* Instructions & QR */}
            <div className="p-8 rounded-2xl border border-border/40 bg-card/20 backdrop-blur-sm space-y-6">
              <h3 className="font-serif text-xl mb-4">Visuals & Guide</h3>
              <div className="space-y-4">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <ImageIcon className="h-3 w-3" /> QR Code Image
                  </label>
                  {formData.qr_code_url && (
                    <img
                      src={formData.qr_code_url}
                      alt="KBZ Pay QR code"
                      className="h-32 w-32 rounded-xl border border-border/40 object-cover"
                    />
                  )}
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="relative inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl border border-border/40 bg-background/50 px-4 text-xs font-bold uppercase tracking-widest">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleQrUpload}
                        disabled={isUploadingQr}
                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                      />
                      {isUploadingQr ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ImageIcon className="h-4 w-4" />
                      )}
                      {isUploadingQr
                        ? "Uploading..."
                        : formData.qr_code_url
                          ? "Replace image"
                          : "Choose image"}
                    </label>
                    {formData.qr_code_url && (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setFormData((prev) => ({ ...prev, qr_code_url: "" }))}
                        className="h-12 text-xs font-bold uppercase tracking-widest"
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                  <p className="text-[11px] italic text-muted-foreground">
                    Pick a photo or screenshot from your phone or computer. Remember to press Save
                    Settings.
                  </p>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Info className="h-3 w-3" /> Instructions
                  </label>
                  <Textarea
                    name="instructions"
                    value={formData.instructions ?? ""}
                    onChange={handleChange}
                    placeholder="Step-by-step instructions for the customer..."
                    className="min-h-[120px] bg-background/50 border-border/40"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="p-8 rounded-2xl border border-border/40 bg-card/20 backdrop-blur-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-xl">Bank Transfer Details</h3>
                <p className="text-xs text-muted-foreground italic">
                  Shown to customers on the final checkout step
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="bank_active"
                  checked={bankData.is_active ?? false}
                  onCheckedChange={(checked) =>
                    setBankData((prev) => ({ ...prev, is_active: checked }))
                  }
                />
                <Label
                  htmlFor="bank_active"
                  className="text-xs font-bold uppercase tracking-widest cursor-pointer"
                >
                  {bankData.is_active ? "Active" : "Inactive"}
                </Label>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Bank Name
                </label>
                <Input
                  name="bank_name"
                  value={bankData.bank_name ?? ""}
                  onChange={handleBankChange}
                  placeholder="e.g., KBZ Bank"
                  className="h-12 bg-background/50 border-border/40"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Account Name
                </label>
                <Input
                  name="account_name"
                  value={bankData.account_name ?? ""}
                  onChange={handleBankChange}
                  className="h-12 bg-background/50 border-border/40"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Account Number
                </label>
                <Input
                  name="account_number"
                  value={bankData.account_number ?? ""}
                  onChange={handleBankChange}
                  className="h-12 bg-background/50 border-border/40"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Branch
                </label>
                <Input
                  name="branch"
                  value={bankData.branch ?? ""}
                  onChange={handleBankChange}
                  className="h-12 bg-background/50 border-border/40"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Instructions
              </label>
              <Textarea
                name="instructions"
                value={bankData.instructions ?? ""}
                onChange={handleBankChange}
                placeholder="Transfer steps for the customer..."
                className="min-h-[100px] bg-background/50 border-border/40"
              />
            </div>
            <div className="flex justify-end">
              <Button
                type="button"
                onClick={handleBankSubmit}
                disabled={bankMutation.isPending}
                className="h-12 min-w-[180px] text-xs font-bold uppercase tracking-widest rounded-xl"
              >
                {bankMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Save Bank Details
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-4 pt-8">
            <Button
              type="submit"
              disabled={updateMutation.isPending}
              className="h-14 min-w-[200px] bg-accent hover:bg-accent/90 text-sm font-bold uppercase tracking-widest rounded-xl"
            >
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Settings
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
