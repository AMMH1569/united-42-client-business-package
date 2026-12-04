import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getAdminSettings, updateAdminSetting } from "@/lib/settings.functions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Save, Loader2, Globe, Truck, DollarSign, AlertCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ChangePasswordCard } from "@/components/account/ChangePasswordCard";
import { convertUsdToMmk, formatMMK, getCurrentExchangeRate } from "@/lib/commerce.server";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export const Route = createFileRoute("/_authenticated/admin/settings/")({
  component: AdminSettingsPage,
});

function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const { data: exchangeRate } = useQuery({
    queryKey: ["exchangeRate"],
    queryFn: () => getCurrentExchangeRate(),
  });
  const { data: settings = {} } = useSuspenseQuery({
    queryKey: ["admin", "settings"],
    queryFn: () => getAdminSettings(),
  });

  const typedSettings = isRecord(settings) ? settings : {};

  const settingValue = (key: string, fallback: string) => {
    const value = typedSettings[key];
    return typeof value === "string" || typeof value === "number" ? String(value) : fallback;
  };

  const updateMutation = useMutation({
    mutationFn: (vars: { key: string; value: unknown }) => updateAdminSetting({ data: vars }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "settings"] });
      toast.success("Setting updated");
    },
    onError: (err) => toast.error(err.message),
  });

  const [formValues, setFormValues] = useState<Record<string, string>>({
    site_name: settingValue("site_name", "UNITED 42"),
    contact_email: settingValue("contact_email", "support@united42.com"),
    delivery_fee_mmk: settingValue("delivery_fee_mmk", "5000"),
    free_delivery_threshold_usd: settingValue("free_delivery_threshold_usd", "100"),
    low_stock_threshold: settingValue("low_stock_threshold", "5"),
  });

  const handleSave = (key: string) => {
    updateMutation.mutate({ key, value: formValues[key] });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-serif">General Settings</h2>
        <p className="text-muted-foreground">
          Configure global store parameters and business details
        </p>
      </div>

      <div className="grid gap-6">
        <Card className="bg-background/50 border-primary/10">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" /> Store Identity
            </CardTitle>
            <CardDescription>Public brand information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Store Name</Label>
                <div className="flex gap-2">
                  <Input
                    value={formValues["site_name"]}
                    onChange={(e) =>
                      setFormValues((prev) => ({ ...prev, site_name: e.target.value }))
                    }
                  />
                  <Button
                    size="sm"
                    onClick={() => handleSave("site_name")}
                    disabled={updateMutation.isPending}
                  >
                    {updateMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Contact Email</Label>
                <div className="flex gap-2">
                  <Input
                    value={formValues["contact_email"]}
                    onChange={(e) =>
                      setFormValues((prev) => ({ ...prev, contact_email: e.target.value }))
                    }
                  />
                  <Button
                    size="sm"
                    onClick={() => handleSave("contact_email")}
                    disabled={updateMutation.isPending}
                  >
                    {updateMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-background/50 border-primary/10">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Truck className="h-5 w-5 text-primary" /> Logistics
            </CardTitle>
            <CardDescription>Delivery and shipping fees</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Standard Delivery Fee (MMK)</Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    value={formValues["delivery_fee_mmk"]}
                    onChange={(e) =>
                      setFormValues((prev) => ({ ...prev, delivery_fee_mmk: e.target.value }))
                    }
                  />
                  <Button
                    size="sm"
                    onClick={() => handleSave("delivery_fee_mmk")}
                    disabled={updateMutation.isPending}
                  >
                    {updateMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Free Delivery Threshold (USD)</Label>
                <p className="text-xs text-muted-foreground">
                  Converted using the current USD-to-MMK exchange rate; the stored value remains in
                  USD.
                </p>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    value={formValues["free_delivery_threshold_usd"]}
                    onChange={(e) =>
                      setFormValues((prev) => ({
                        ...prev,
                        free_delivery_threshold_usd: e.target.value,
                      }))
                    }
                  />
                  <Button
                    size="sm"
                    onClick={() => handleSave("free_delivery_threshold_usd")}
                    disabled={updateMutation.isPending}
                  >
                    {updateMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                {exchangeRate &&
                  Number.isFinite(Number(formValues["free_delivery_threshold_usd"])) && (
                    <p className="text-xs text-muted-foreground">
                      Approximately{" "}
                      {formatMMK(
                        convertUsdToMmk(
                          Number(formValues["free_delivery_threshold_usd"]),
                          exchangeRate,
                        ),
                      )}
                    </p>
                  )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-background/50 border-primary/10">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-primary" /> Inventory
            </CardTitle>
            <CardDescription>Stock monitoring and alerts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Low Stock Threshold (Units)</Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    value={formValues["low_stock_threshold"]}
                    onChange={(e) =>
                      setFormValues((prev) => ({ ...prev, low_stock_threshold: e.target.value }))
                    }
                  />
                  <Button
                    size="sm"
                    onClick={() => handleSave("low_stock_threshold")}
                    disabled={updateMutation.isPending}
                  >
                    {updateMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        <ChangePasswordCard title="Admin Password" />
      </div>
    </div>
  );
}
