import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { lovable } from "@/integrations/lovable";

export const Route = createFileRoute("/auth")({
  component: AuthPage,
});

function AuthPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [needsVerification, setNeedsVerification] = useState(false);
  const navigate = useNavigate();
  const search = Route.useSearch() as { redirect?: string };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        setNeedsVerification(false);
        toast.success("Sign in successful");
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (error) throw error;
        toast.success("Check your email for the confirmation link");
      }

      const redirectTo = search.redirect || "/account";
      navigate({ to: redirectTo });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Authentication failed";
      setNeedsVerification(/email not confirmed/i.test(message));
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!email) {
      toast.error("Enter your email first");
      return;
    }
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Verification email sent again. Check your inbox.");
  };

  const handleGoogleLogin = async () => {
    try {
      try {
        sessionStorage.setItem("post_auth_redirect", search.redirect || "/account");
      } catch {
        // sessionStorage can be unavailable in privacy-restricted contexts.
      }
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin,
      });
      if (result.error) throw result.error;
      if (!("redirected" in result) || !result.redirected) {
        toast.success("Sign in successful");
        navigate({ to: search.redirect || "/account" });
      }
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Authentication failed");
    }
  };

  return (
    <div className="container flex items-center justify-center min-h-[80vh] py-12">
      <Card className="w-full max-w-md bg-card/30 backdrop-blur-sm border-border/40">
        <CardHeader className="space-y-1">
          <CardTitle className="text-3xl font-serif text-center">
            {mode === "login" ? "Welcome Back" : "Create Account"}
          </CardTitle>
          <CardDescription className="text-center font-sans">
            {mode === "login"
              ? "Enter your credentials to access your account"
              : "Join UNITED 42 for a premium experience"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 font-sans">
          <form onSubmit={handleAuth} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-background/50"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                {mode === "login" && (
                  <Link to="/forgot-password" className="text-xs text-primary hover:underline">
                    Forgot password?
                  </Link>
                )}
              </div>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="bg-background/50"
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-accent text-accent-foreground font-bold hover:bg-accent/90"
              disabled={isLoading}
            >
              {isLoading ? "Processing..." : mode === "login" ? "Sign In" : "Sign Up"}
            </Button>
          </form>

          {needsVerification && mode === "login" && (
            <div className="rounded-lg border border-border bg-secondary/40 p-3 text-sm text-muted-foreground">
              This email isn't verified yet.{" "}
              <button
                type="button"
                onClick={handleResendVerification}
                className="font-semibold text-primary hover:underline"
              >
                Resend verification email
              </button>
            </div>
          )}

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border/40"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
            </div>
          </div>

          <Button
            variant="outline"
            type="button"
            className="w-full border-border/40 hover:bg-accent/10"
            onClick={handleGoogleLogin}
          >
            <svg
              className="mr-2 h-4 w-4"
              aria-hidden="true"
              focusable="false"
              data-prefix="fab"
              data-icon="google"
              role="img"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 488 512"
            >
              <path
                fill="currentColor"
                d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"
              ></path>
            </svg>
            Continue with Google
          </Button>
        </CardContent>
        <CardFooter className="flex flex-col space-y-4">
          <div className="text-sm text-center text-muted-foreground font-sans">
            {mode === "login" ? (
              <>
                Don't have an account?{" "}
                <button
                  onClick={() => setMode("signup")}
                  className="text-accent hover:underline font-bold"
                >
                  Sign Up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  onClick={() => setMode("login")}
                  className="text-accent hover:underline font-bold"
                >
                  Sign In
                </button>
              </>
            )}
          </div>

          {mode === "login" && (
            <div className="pt-2 border-t border-border/10 w-full text-center">
              <Link
                to="/admin/login"
                className="text-[10px] uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors font-bold"
              >
                Admin Login
              </Link>
            </div>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
