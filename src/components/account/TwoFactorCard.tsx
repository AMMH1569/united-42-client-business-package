import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck, Loader2, ShieldOff } from "lucide-react";
import { toast } from "sonner";

type Factor = { id: string; status: string; friendly_name?: string | null };

type Enrollment = { factorId: string; qr: string; secret: string };

export function TwoFactorCard() {
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [verified, setVerified] = useState<Factor | null>(null);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [code, setCode] = useState("");

  const refresh = async () => {
    setLoading(true);
    const { data, error } = await supabase.auth.mfa.listFactors();
    if (error) {
      toast.error(error.message);
    } else {
      const totp = (data?.totp ?? []) as Factor[];
      setVerified(totp.find((f) => f.status === "verified") ?? null);
    }
    setLoading(false);
  };

  useEffect(() => {
    void refresh();
  }, []);

  const startEnroll = async () => {
    setBusy(true);
    try {
      // Clean up any abandoned unverified factors first.
      const { data: list } = await supabase.auth.mfa.listFactors();
      for (const f of (list?.totp ?? []) as Factor[]) {
        if (f.status !== "verified") await supabase.auth.mfa.unenroll({ factorId: f.id });
      }

      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: `UNITED 42 ${Date.now()}`,
      });
      if (error) throw error;
      setCode("");
      setEnrollment({
        factorId: data.id,
        qr: data.totp.qr_code,
        secret: data.totp.secret,
      });
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Could not start two-factor setup");
    } finally {
      setBusy(false);
    }
  };

  const confirmEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrollment) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId: enrollment.factorId,
        code: code.trim(),
      });
      if (error) throw error;
      setEnrollment(null);
      setCode("");
      toast.success("Two-factor authentication enabled");
      await refresh();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Invalid verification code");
    } finally {
      setBusy(false);
    }
  };

  const cancelEnroll = async () => {
    if (!enrollment) return;
    setBusy(true);
    await supabase.auth.mfa.unenroll({ factorId: enrollment.factorId });
    setEnrollment(null);
    setCode("");
    setBusy(false);
  };

  const disable = async () => {
    if (!verified) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.mfa.unenroll({ factorId: verified.id });
      if (error) throw error;
      toast.success("Two-factor authentication disabled");
      await refresh();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Could not disable two-factor");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="bg-background/50 border-primary/10">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary" /> Two-Factor Authentication
        </CardTitle>
        <CardDescription>
          Add a one-time code from an authenticator app to protect your account.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Checking status…
          </div>
        ) : verified ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Two-factor authentication is <span className="text-primary font-bold">enabled</span>{" "}
              on this account.
            </p>
            <Button variant="outline" onClick={disable} disabled={busy}>
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <ShieldOff className="h-4 w-4 mr-2" />
              )}
              Disable
            </Button>
          </div>
        ) : enrollment ? (
          <form onSubmit={confirmEnroll} className="space-y-4 max-w-md">
            <p className="text-sm text-muted-foreground">
              Scan this QR code with Google Authenticator, Authy, or 1Password, then enter the
              6-digit code.
            </p>
            <img
              src={enrollment.qr}
              alt="Two-factor authentication QR code"
              className="h-44 w-44 rounded-lg bg-white p-2"
            />
            <p className="text-xs text-muted-foreground break-all">
              Manual key: <span className="font-mono">{enrollment.secret}</span>
            </p>
            <div className="space-y-2">
              <Label htmlFor="totp-code">Verification code</Label>
              <Input
                id="totp-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                required
              />
            </div>
            <div className="flex gap-3">
              <Button type="submit" disabled={busy || code.length < 6}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Verify & enable
              </Button>
              <Button type="button" variant="ghost" onClick={cancelEnroll} disabled={busy}>
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <Button onClick={startEnroll} disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Enable two-factor
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
