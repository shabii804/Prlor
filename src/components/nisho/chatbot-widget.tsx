"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Sparkles, Loader2 } from "lucide-react";
import { useUI } from "@/lib/ui-store";
import { useSettings } from "@/lib/settings-store";
import { chatbotSuggestions } from "@/lib/salon-data";

type Msg = { role: "user" | "assistant"; content: string };

export function ChatbotWidget() {
  const { chatbotOpen, openChatbot, closeChatbot, openBooking } = useUI();
  const settings = useSettings((s) => s.settings);
  const welcomeMessage: Msg = {
    role: "assistant",
    content: `Hi gorgeous! 💖 I'm ${settings.name} AI, your personal beauty concierge. Ask me about services, prices, booking, or anything beauty-related!`,
  };
  const [messages, setMessages] = useState<Msg[]>([welcomeMessage]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const send = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: Msg = { role: "user", content: text };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: messages.slice(-6),
        }),
      });
      const data = await res.json();
      const reply = data.reply || "I'm here to help! Please call us at +92 300 1234567.";
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "I'm having trouble right now. Please WhatsApp us at +92 300 1234567." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 3.5, type: "spring" }}
        onClick={() => (chatbotOpen ? closeChatbot() : openChatbot())}
        aria-label="Open chat"
        className="fixed bottom-5 right-5 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[var(--gold)] to-[var(--rose-gold)] text-white shadow-gold-glow hover:scale-110 transition-transform"
      >
        <AnimatePresence mode="wait">
          {chatbotOpen ? (
            <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X className="h-6 w-6" />
            </motion.span>
          ) : (
            <motion.span key="c" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <MessageCircle className="h-6 w-6" />
            </motion.span>
          )}
        </AnimatePresence>
        {/* Pulse ring */}
        {!chatbotOpen && (
          <span className="absolute inset-0 rounded-full border-2 border-[var(--gold)] animate-pulse-gold" />
        )}
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {chatbotOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="fixed bottom-24 right-5 z-[60] w-[calc(100vw-2.5rem)] sm:w-96 h-[min(600px,80vh)] rounded-3xl bg-white border border-[var(--gold)]/25 shadow-deep overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--gold)]/15 bg-gradient-to-r from-[var(--gold)]/10 to-[var(--rose-gold)]/10">
              <div className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[var(--gold)] to-[var(--rose-gold)] shadow-gold-glow">
                  <Sparkles className="h-5 w-5 text-white" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-green-500 border-2 border-white" />
              </div>
              <div className="flex-1">
                <div className="font-display text-sm font-bold text-[var(--deep-plum)]">{settings.name} AI Assistant</div>
                <div className="text-[10px] text-green-700 flex items-center gap-1">
                  <span className="h-1 w-1 rounded-full bg-green-500 animate-pulse" /> Online · Replies instantly
                </div>
              </div>
              <button
                onClick={closeChatbot}
                aria-label="Close chat"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--cream)] text-[var(--deep-plum)]/70 hover:bg-[var(--soft-pink)]/50 hover:text-[var(--rose-gold)] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-[var(--cream)]/40">
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm ${
                      m.role === "user"
                        ? "bg-gradient-to-br from-[var(--gold)] to-[var(--rose-gold)] text-white rounded-br-sm"
                        : "bg-white border border-[var(--gold)]/20 text-[var(--deep-plum)] rounded-bl-sm shadow-sm"
                    }`}
                  >
                    {m.content}
                  </div>
                </motion.div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-[var(--gold)]/20 rounded-2xl rounded-bl-sm px-3.5 py-3 shadow-sm">
                    <div className="flex gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--gold)]/60 animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--gold)]/60 animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--gold)]/60 animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}

              {/* Quick suggestions (show only at start) */}
              {messages.length === 1 && !loading && (
                <div className="pt-2">
                  <div className="text-[10px] text-[var(--deep-plum)]/55 mb-2">Quick questions:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {chatbotSuggestions.map((s) => (
                      <button
                        key={s}
                        onClick={() => send(s)}
                        className="rounded-full bg-white border border-[var(--gold)]/20 px-3 py-1.5 text-xs text-[var(--deep-plum)]/80 hover:border-[var(--gold)]/60 hover:text-[var(--rose-gold)] hover:bg-[var(--cream)] transition-all"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="border-t border-[var(--gold)]/15 p-3 bg-white">
              <div className="flex items-center gap-2 rounded-full bg-[var(--cream)]/70 border border-[var(--gold)]/25 pl-4 pr-1 py-1 focus-within:border-[var(--gold)]/60 focus-within:bg-white transition-all">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && send(input)}
                  placeholder="Ask anything about beauty…"
                  className="flex-1 bg-transparent text-sm text-[var(--deep-plum)] placeholder:text-[var(--deep-plum)]/40 outline-none"
                />
                <button
                  onClick={() => send(input)}
                  disabled={!input.trim() || loading}
                  aria-label="Send"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--rose-gold)] text-white disabled:opacity-40"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </button>
              </div>
              <div className="mt-2 text-center">
                <button
                  onClick={() => {
                    closeChatbot();
                    openBooking();
                  }}
                  className="text-[11px] text-[var(--rose-gold)] hover:underline"
                >
                  Or book an appointment directly →
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
