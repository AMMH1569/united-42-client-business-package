import { useEffect, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import {
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";

export const AGE_LIMIT = 18;

const CONSENT_KEY = "united42-age-consent-until";
const CONSENT_DAYS = 30;

type AgeGateState = "checking" | "prompt" | "denied" | "accepted";

export function AgeGate() {
  const [state, setState] = useState<AgeGateState>("checking");

  useEffect(() => {
    try {
      const expiry = Number(window.localStorage.getItem(CONSENT_KEY));
      setState(Number.isFinite(expiry) && expiry > Date.now() ? "accepted" : "prompt");
    } catch (error) {
      console.error("Could not read age-verification consent from localStorage.", error);
      setState("prompt");
    }
  }, []);

  const accept = () => {
    try {
      window.localStorage.setItem(
        CONSENT_KEY,
        String(Date.now() + CONSENT_DAYS * 24 * 60 * 60 * 1000),
      );
      setState("accepted");
    } catch (error) {
      console.error("Could not save age-verification consent to localStorage.", error);
      setState("accepted");
    }
  };

  if (state === "checking" || state === "accepted") return null;

  return (
    <DialogPrimitive.Root open onOpenChange={() => undefined}>
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content
          aria-describedby="age-gate-description"
          className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 space-y-5 rounded-xl border bg-background p-6 shadow-xl"
          onEscapeKeyDown={(event) => event.preventDefault()}
          onPointerDownOutside={(event) => event.preventDefault()}
        >
          <DialogTitle className="text-xl font-semibold">Are you {AGE_LIMIT} or older?</DialogTitle>
          <DialogDescription id="age-gate-description">
            {state === "denied"
              ? `Sorry, UNITED 42 is only available to people aged ${AGE_LIMIT} or older. Please leave this website.`
              : `You must be at least ${AGE_LIMIT} years old to enter UNITED 42.`}
          </DialogDescription>
          {state === "prompt" && (
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setState("denied")}>
                No
              </Button>
              <Button onClick={accept}>Yes</Button>
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPortal>
    </DialogPrimitive.Root>
  );
}
