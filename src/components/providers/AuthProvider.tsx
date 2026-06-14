"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useWeatherSession, type UseSessionResult } from "@/hooks/use-session";

// ─────────────────────────────────────────────────────────────────────────────
// Context
// ─────────────────────────────────────────────────────────────────────────────

const AuthContext = createContext<UseSessionResult | null>(null);

// ─────────────────────────────────────────────────────────────────────────────
// Provider
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Wraps the React tree with session data so any child can call `useAuth()`
 * without each component making an independent session request.
 *
 * Place this once in `app/layout.tsx` (or a dedicated `providers.tsx`).
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const session = useWeatherSession();

  return (
    <AuthContext.Provider value={session}>{children}</AuthContext.Provider>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns the current session from context.
 * Must be used inside `<AuthProvider>`.
 *
 * @throws if called outside `<AuthProvider>`
 */
export function useAuth(): UseSessionResult {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("`useAuth` must be used inside `<AuthProvider>`.");
  }
  return ctx;
}
