import { useState, ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { addAddress } from "@/lib/auth.functions";

interface Props {
  trigger: ReactNode;
  onCreated?: (id: string) => void;
}

export function AddAddressDialog({ trigger, onCreated }: Props) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const addAddressFn = useServerFn(addAddress);
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    label: "",
    full_name: "",
    phone: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: "",
  });

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const created: unknown = await addAddressFn({
        data: {
          label: form.label || null,
          full_name: form.full_name,
          phone: form.phone,
          address_line1: form.address_line1,
          address_line2: form.address_line2 || null,
          city: form.city,
          state: form.state || null,
          postal_code: form.postal_code || null,
          country: "Myanmar",
          is_default: false,
        },
      });
      await queryClient.invalidateQueries({ queryKey: ["addresses"] });
      toast.success("Address saved");
      setOpen(false);
      setForm({
        label: "",
        full_name: "",
        phone: "",
        address_line1: "",
        address_line2: "",
        city: "",
        state: "",
        postal_code: "",
      });
      if (
        typeof created === "object" &&
        created !== null &&
        "id" in created &&
        typeof created.id === "string"
      ) {
        onCreated?.(created.id);
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save address");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Add Address</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-widest">Full Name</Label>
              <Input required value={form.full_name} onChange={set("full_name")} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-widest">Phone</Label>
              <Input required value={form.phone} onChange={set("phone")} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label className="text-[10px] uppercase tracking-widest">Address Line 1</Label>
              <Input required value={form.address_line1} onChange={set("address_line1")} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label className="text-[10px] uppercase tracking-widest">Address Line 2</Label>
              <Input value={form.address_line2} onChange={set("address_line2")} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-widest">City</Label>
              <Input required value={form.city} onChange={set("city")} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-widest">State / Region</Label>
              <Input value={form.state} onChange={set("state")} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-widest">Postal Code</Label>
              <Input value={form.postal_code} onChange={set("postal_code")} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-widest">Label</Label>
              <Input value={form.label} onChange={set("label")} placeholder="Home / Office" />
            </div>
          </div>
          <div className="pt-2 flex justify-end">
            <Button type="submit" disabled={isSubmitting} className="rounded-full px-8 gap-2">
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Address
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
