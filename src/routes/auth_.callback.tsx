import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

type OtpType =
  | "signup"
  | "invite"
  | "magiclink"
  | "recovery"
  | "email_change"
  | "email"
  | "phone_change"
  | "sms";

function isOtpType(value: string): value is OtpType {
  return (
    value === "signup" ||
    value === "invite" ||
    value === "magiclink" ||
    value === "recovery" ||
    value === "email_change" ||
    value === "email" ||
    value === "phone_change" ||
    value === "sms"
  );
}

export const Route = createFileRoute("/auth_/callback")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Verifying your account | UNITED 42" },
      {
        name: "description",
        content:
          "Confirming your UNITED 42 account so you can sign in and order spirits, wine, beer and bar essentials.",
      },
      { property: "og:title", content: "Verifying your account | UNITED 42" },
      { property: "og:description", content: "Confirming your UNITED 42 account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthCallback,
});

function AuthCallback() {
  const navigate = useNavigate();
  const [message, setMessage] = useState("Verifying your email...");

  useEffect(() => {
    const run = async () => {
      const url = new URL(window.location.href);
      const params = url.searchParams;
      const hash = new URLSearchParams(url.hash.replace(/^#/, ""));

      const errorDescription = params.get("error_description") || hash.get("error_description");
      if (errorDescription) {
        toast.error(errorDescription);
        navigate({ to: "/auth", replace: true });
        return;
      }

      try {
        const tokenHash = params.get("token_hash");
        const type = params.get("type");
        const code = params.get("code");
        const accessToken = hash.get("access_token");
        const refreshToken = hash.get("refresh_token");

        if (tokenHash && type) {
          // Email confirmation / recovery link (PKCE-less OTP flow)
          if (!isOtpType(type)) throw new Error("Unsupported verification link type.");
          const { error } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type,
          });
          if (error) throw error;
        } else if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
        } else if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (error) throw error;
        }

        const { data } = await supabase.auth.getUser();
        if (data.user?.email_confirmed_at || data.user?.confirmed_at) {
          toast.success("Email verified. You're signed in.");
          navigate({ to: "/account", replace: true });
          return;
        }

        setMessage("Verification complete. Please sign in.");
        navigate({ to: "/auth", replace: true });
      } catch (error: unknown) {
        toast.error(
          error instanceof Error ? error.message : "Verification link is invalid or has expired.",
        );
        navigate({ to: "/auth", replace: true });
      }
    };

    void run();
  }, [navigate]);

  return (
    <div className="container flex flex-col items-center justify-center gap-4 min-h-[60vh]">
      <Loader2 className="h-8 w-8 animate-spin text-accent" />
      <p className="text-muted-foreground font-sans">{message}</p>
    </div>
  );
}
