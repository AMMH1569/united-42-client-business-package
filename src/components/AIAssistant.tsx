import * as React from "react";
import { MessageSquare, X, Send, Loader2, Phone, Facebook, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { sendChatMessage, getConversationHistory } from "@/lib/ai.functions";
import { useServerFn } from "@tanstack/react-start";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  created_at?: string;
  isError?: boolean;
}

function isChatResponse(value: unknown): value is { conversationId: string; message: ChatMessage } {
  if (typeof value !== "object" || value === null || !("message" in value)) return false;
  const message = value.message;
  return (
    "conversationId" in value &&
    typeof value.conversationId === "string" &&
    typeof message === "object" &&
    message !== null &&
    "role" in message &&
    (message.role === "user" || message.role === "assistant") &&
    "content" in message &&
    typeof message.content === "string" &&
    (!("created_at" in message) ||
      message.created_at === undefined ||
      typeof message.created_at === "string") &&
    (!("isError" in message) ||
      message.isError === undefined ||
      typeof message.isError === "boolean")
  );
}

export function AIAssistant() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const [conversationId, setConversationId] = React.useState<string | null>(null);
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const sendMessageFn = useServerFn(sendChatMessage);
  const getHistoryFn = useServerFn(getConversationHistory);

  const sessionId = React.useMemo(() => {
    if (typeof window === "undefined") return "";
    let id = localStorage.getItem("ai_session_id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("ai_session_id", id);
    }
    return id;
  }, []);

  React.useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // Swipe gestures (touch + pointer drag) to open/close the assistant.
  // Swipe left near the right edge -> open. Swipe right on the panel -> close.
  React.useEffect(() => {
    let startX = 0;
    let startY = 0;
    let tracking = false;

    const isTypingTarget = (target: EventTarget | null) => {
      const el = target as HTMLElement | null;
      return !!el?.closest?.("input, textarea, [contenteditable=true]");
    };

    const onStart = (x: number, y: number, target: EventTarget | null) => {
      if (isTypingTarget(target)) {
        tracking = false;
        return;
      }
      const fromRightEdge = window.innerWidth - x < 60;
      const insidePanel = !!(target as HTMLElement | null)?.closest?.("[data-ai-panel]");
      tracking = isOpen ? insidePanel : fromRightEdge;
      startX = x;
      startY = y;
    };

    const onEnd = (x: number, y: number) => {
      if (!tracking) return;
      tracking = false;
      const dx = x - startX;
      const dy = y - startY;
      if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx)) return;
      if (dx < 0 && !isOpen) setIsOpen(true);
      if (dx > 0 && isOpen) setIsOpen(false);
    };

    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) onStart(t.clientX, t.clientY, e.target);
    };
    const onTouchEnd = (e: TouchEvent) => {
      const t = e.changedTouches[0];
      if (t) onEnd(t.clientX, t.clientY);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      onStart(e.clientX, e.clientY, e.target);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      onEnd(e.clientX, e.clientY);
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [isOpen]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      role: "user",
      content: message,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setMessage("");
    setIsLoading(true);

    try {
      const result: unknown = await sendMessageFn({
        data: {
          message: userMsg.content,
          conversationId: conversationId || undefined,
          sessionId,
        },
      });

      if (isChatResponse(result)) {
        setConversationId(result.conversationId || null);
        setMessages((prev) => [...prev, result.message]);
      }
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I'm sorry, I'm having trouble connecting right now. Please try again or contact us directly.",
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className={cn(
          "fixed bottom-16 right-4 z-50 h-14 w-14 rounded-full shadow-2xl transition-all duration-300 hover:scale-110 sm:bottom-10 sm:right-6",
          isOpen ? "scale-0 opacity-0" : "scale-100 opacity-100",
        )}
      >
        <MessageSquare className="h-6 w-6" />
      </Button>

      <div
        data-ai-panel
        className={cn(
          "fixed bottom-16 right-4 z-50 flex flex-col overflow-hidden rounded-2xl border bg-background shadow-2xl transition-all duration-500 sm:bottom-10 sm:right-6",
          isOpen
            ? "h-[600px] w-[90vw] opacity-100 sm:w-[400px]"
            : "pointer-events-none h-0 w-0 opacity-0",
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b bg-primary px-4 py-4 text-primary-foreground">
          <div>
            <h3 className="font-serif text-lg font-medium">UNITED 42 Support</h3>
            <p className="text-xs opacity-80">Online Assistant</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(false)}
            className="text-primary-foreground hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            <div className="rounded-lg bg-muted p-3 text-sm">
              Hello! I'm the UNITED 42 AI Assistant. I can help you with product information,
              orders, and business policies. How can I help you today?
            </div>

            {messages.map((msg, i) => (
              <div
                key={i}
                className={cn("flex flex-col", msg.role === "user" ? "items-end" : "items-start")}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-2 text-sm",
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground",
                    msg.isError && "border border-destructive text-destructive",
                  )}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground italic">
                <Loader2 className="h-3 w-3 animate-spin" />
                Assistant is typing...
              </div>
            )}

            <div ref={scrollRef} />
          </div>
        </ScrollArea>

        {/* Footer Support CTA */}
        <div className="border-t bg-muted/30 px-4 py-3">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Contact Human Support
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="h-8 flex-1 text-[10px]" asChild>
              <a href="tel:+9595092762">
                <Phone className="mr-1 h-3 w-3" /> Phone
              </a>
            </Button>
            <Button variant="outline" size="sm" className="h-8 flex-1 text-[10px]" asChild>
              <a href="viber://chat?number=+9595092762">
                <MessageCircle className="mr-1 h-3 w-3" /> Viber
              </a>
            </Button>
            <Button variant="outline" size="sm" className="h-8 flex-1 text-[10px]" asChild>
              <a href="https://facebook.com/united42" target="_blank" rel="noreferrer">
                <Facebook className="mr-1 h-3 w-3" /> FB
              </a>
            </Button>
          </div>
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="border-t p-4">
          <div className="flex gap-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask a question..."
              disabled={isLoading}
              className="flex-1"
            />
            <Button type="submit" size="icon" disabled={isLoading || !message.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
