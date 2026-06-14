"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { X, Mail, Lock, Loader2, Eye, EyeOff } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
}

type Mode = "signin" | "signup";

export function LoginModal({ open, onClose }: LoginModalProps) {
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setEmail("");
    setPassword("");
    setName("");
    setError(null);
    setShowPw(false);
  };

  const switchMode = (m: Mode) => {
    setMode(m);
    setError(null);
  };

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      setLoading(true);

      try {
        if (mode === "signin") {
          await authClient.signIn.email(
            {
              email,
              password,
            },
            {
              onSuccess: () => {
                toast.success("Welcome back!");
                reset();
                onClose();
                window.location.reload();
              },
              onError: (ctx) => {
                setError(ctx.error.message || "Sign-in failed");
              },
            }
          );
        } else {
          if (!name.trim()) throw new Error("Name is required");

          await authClient.signUp.email(
            {
              name,
              email,
              password,
            },
            {
              onSuccess: () => {
                toast.success("Account created!");
                reset();
                onClose();
                window.location.reload();
              },
              onError: (ctx) => {
                setError(ctx.error.message || "Sign-up failed");
              },
            }
          );
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Something went wrong";
        setError(msg);
      } finally {
        setLoading(false);
      }
    },
    [mode, email, password, name, onClose]
  );

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="
          glass-card border-white/15 text-white
          sm:max-w-md
        "
        style={{ background: "oklch(0.16 0.05 255 / 0.92)" }}
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-bold text-white">
            {mode === "signin" ? "Welcome back" : "Create account"}
          </DialogTitle>
        </DialogHeader>

        {/* Mode tabs */}
        <div className="flex gap-1 rounded-xl bg-white/8 p-1">
          {(["signin", "signup"] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => switchMode(m)}
              className={`
                flex-1 rounded-lg py-1.5 text-sm font-medium transition-all duration-200
                ${mode === m
                  ? "bg-sky-500 text-white shadow-sm"
                  : "text-white/50 hover:text-white/80"
                }
              `}
              id={`auth-tab-${m}`}
            >
              {m === "signin" ? "Sign in" : "Sign up"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 pt-2">
          {mode === "signup" && (
            <div className="relative">
              <Input
                id="auth-name"
                type="text"
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="bg-white/8 border-white/15 text-white placeholder:text-white/35 focus:border-sky-400/60"
                autoComplete="name"
              />
            </div>
          )}

          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
            <Input
              id="auth-email"
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-white/8 border-white/15 text-white placeholder:text-white/35 focus:border-sky-400/60 pl-9"
              autoComplete={mode === "signin" ? "email" : "new-email"}
            />
          </div>

          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
            <Input
              id="auth-password"
              type={showPw ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              className="bg-white/8 border-white/15 text-white placeholder:text-white/35 focus:border-sky-400/60 pl-9 pr-10"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
              aria-label={showPw ? "Hide password" : "Show password"}
            >
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-lg bg-rose-500/15 border border-rose-500/25 px-3 py-2 text-sm text-rose-300"
              role="alert"
            >
              {error}
            </motion.p>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="mt-1 w-full bg-sky-500 hover:bg-sky-400 text-white border-0 font-medium"
            id="auth-submit-btn"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : null}
            {mode === "signin" ? "Sign in" : "Create account"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
