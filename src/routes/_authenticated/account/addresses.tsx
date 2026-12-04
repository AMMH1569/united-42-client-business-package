import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { getAddresses, deleteAddress, setDefaultAddress } from "@/lib/auth.functions";
import { MapPin, Phone, Trash2, CheckCircle2, Plus, Loader2 } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AddAddressDialog } from "@/components/account/AddAddressDialog";

export const Route = createFileRoute("/_authenticated/account/addresses")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["addresses"],
      queryFn: () => getAddresses(),
    });
  },
  component: AddressesPage,
});

function AddressesPage() {
  const { data: addresses } = useSuspenseQuery({
    queryKey: ["addresses"],
    queryFn: () => getAddresses(),
  });

  const deleteAddressFn = useServerFn(deleteAddress);
  const setDefaultAddressFn = useServerFn(setDefaultAddress);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const handleDelete = async (id: string) => {
    setIsProcessing(id);
    try {
      await deleteAddressFn({ data: { id } });
      await queryClient.invalidateQueries({ queryKey: ["addresses"] });
      toast.success("Address deleted");
    } catch (e) {
      toast.error("Failed to delete address");
    } finally {
      setIsProcessing(null);
    }
  };

  const handleSetDefault = async (id: string) => {
    setIsProcessing(id);
    try {
      await setDefaultAddressFn({ data: { id } });
      await queryClient.invalidateQueries({ queryKey: ["addresses"] });
      toast.success("Default address updated");
    } catch (e) {
      toast.error("Failed to update default address");
    } finally {
      setIsProcessing(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-serif">Saved Addresses</h2>
          <p className="text-muted-foreground italic">Manage your delivery locations.</p>
        </div>
        <AddAddressDialog
          trigger={
            <Button className="rounded-full gap-2 px-6">
              <Plus className="h-4 w-4" /> Add New
            </Button>
          }
        />
      </div>

      {addresses.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted/10 flex items-center justify-center text-muted-foreground/30">
            <MapPin className="h-10 w-10" />
          </div>
          <p className="text-muted-foreground">No saved addresses yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className={`p-6 rounded-2xl border transition-all relative group ${
                addr.is_default
                  ? "border-accent bg-accent/5"
                  : "border-border/40 bg-background/20 hover:border-accent/30"
              }`}
            >
              <div className="flex justify-between mb-4">
                <span
                  className={`text-[10px] font-bold uppercase tracking-[0.2em] ${addr.is_default ? "text-accent" : "text-muted-foreground"}`}
                >
                  {addr.is_default ? "Default Address" : addr.label || "Shipping Address"}
                </span>
                <MapPin
                  className={`h-4 w-4 ${addr.is_default ? "text-accent" : "text-muted-foreground/40"}`}
                />
              </div>

              <div className="space-y-1">
                <p className="font-bold text-lg">{addr.full_name}</p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="h-3 w-3" />
                  {addr.phone}
                </div>
                <div className="mt-3 space-y-0.5">
                  <p className="text-sm">{addr.address_line1}</p>
                  {addr.address_line2 && <p className="text-sm">{addr.address_line2}</p>}
                  <p className="text-sm">
                    {addr.city}, {addr.state} {addr.postal_code}
                  </p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-2">
                    {addr.country}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex gap-4 border-t border-border/20 pt-4">
                {!addr.is_default && (
                  <button
                    disabled={isProcessing === addr.id}
                    onClick={() => handleSetDefault(addr.id)}
                    className="text-[10px] font-bold uppercase text-accent hover:text-primary transition-colors flex items-center gap-1"
                  >
                    {isProcessing === addr.id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-3 w-3" />
                    )}
                    Set Default
                  </button>
                )}
                <button
                  disabled={isProcessing === addr.id}
                  onClick={() => handleDelete(addr.id)}
                  className="text-[10px] font-bold uppercase text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1 ml-auto"
                >
                  <Trash2 className="h-3 w-3" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
