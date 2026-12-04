import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Upload, FileText, CheckCircle2, Loader2, X } from "lucide-react";
import { submitPaymentProof } from "@/lib/payments.functions";

interface PaymentProofUploadProps {
  paymentId: string;
  orderId: string;
  onSuccess?: () => void;
}

export function PaymentProofUpload({ paymentId, orderId, onSuccess }: PaymentProofUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith("image/")) {
        toast.error("Please upload an image file (screenshot)");
        return;
      }
      if (selectedFile.size > 5 * 1024 * 1024) {
        toast.error("File size must be less than 5MB");
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user)
        throw new Error("You must be signed in to upload a payment proof");

      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}.${fileExt}`;
      // Object path is scoped to the owner and the order so storage policies can enforce ownership.
      const filePath = `${userData.user.id}/${orderId}/${fileName}`;

      // 1. Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("payment-proofs")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // 2. Submit metadata to server function
      await submitPaymentProof({
        data: {
          paymentId,
          orderId,
          fileUrl: filePath,
          filename: fileName,
          originalFilename: file.name,
          mimeType: file.type,
          fileSize: file.size,
        },
      });

      setIsSuccess(true);
      toast.success("Payment proof uploaded successfully!");
      if (onSuccess) onSuccess();
    } catch (error: unknown) {
      console.error("Upload error:", error);
      toast.error(error instanceof Error ? error.message : "Failed to upload payment proof");
    } finally {
      setIsUploading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-emerald-500/30 rounded-2xl bg-emerald-500/5 space-y-4">
        <div className="h-16 w-16 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <div className="text-center">
          <h3 className="font-serif text-xl text-emerald-500">Upload Complete</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Our team will verify your payment shortly.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-center p-10 border-2 border-dashed border-border/60 rounded-2xl bg-card/20 hover:border-accent/40 transition-all group relative">
        {file ? (
          <div className="flex flex-col items-center space-y-4 w-full">
            <div className="relative">
              <div className="h-32 w-32 rounded-xl overflow-hidden border border-border/50">
                <img
                  src={URL.createObjectURL(file)}
                  alt="Preview"
                  className="h-full w-full object-cover"
                />
              </div>
              <button
                onClick={() => setFile(null)}
                className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-background border border-border flex items-center justify-center text-muted-foreground hover:text-foreground shadow-sm"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium truncate max-w-[200px]">{file.name}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <Button
              onClick={handleUpload}
              disabled={isUploading}
              className="w-full max-w-[200px] bg-accent hover:bg-accent/90"
            >
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Submit Proof
                </>
              )}
            </Button>
          </div>
        ) : (
          <>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            <div className="flex flex-col items-center space-y-3 pointer-events-none">
              <div className="h-14 w-14 rounded-full bg-accent/10 flex items-center justify-center text-accent group-hover:scale-110 transition-transform">
                <Upload className="h-6 w-6" />
              </div>
              <div className="text-center">
                <p className="font-serif text-lg">Click to upload screenshot</p>
                <p className="text-xs text-muted-foreground mt-1 italic">
                  JPG, PNG or GIF (max 5MB)
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="flex items-start gap-3 p-4 rounded-xl bg-accent/5 border border-accent/10">
        <FileText className="h-5 w-5 text-accent shrink-0 mt-0.5" />
        <div className="text-[11px] leading-relaxed text-muted-foreground italic">
          Please ensure your screenshot clearly shows the{" "}
          <span className="text-accent font-bold">Transaction ID</span>,
          <span className="text-accent font-bold">Date</span>, and{" "}
          <span className="text-accent font-bold">Amount</span>. Manual verification usually takes
          1-2 hours during business hours.
        </div>
      </div>
    </div>
  );
}
