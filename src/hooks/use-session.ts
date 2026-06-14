"use client";

import { useSession } from "@/lib/auth-client";

export type SessionStatus = "loading" | "authenticated" | "unauthenticated";

export interface UseSessionResult {
  session: Awaited<ReturnType<typeof useSession>["data"]> | null;
  user: any;
  status: SessionStatus;
  isPending: boolean;
  isAuthenticated: boolean;
  refetch: () => Promise<any>;
}

export function useWeatherSession(): UseSessionResult {
  const { data, isPending, refetch } = useSession();

  const session = data ?? null;

  const status: SessionStatus = isPending
    ? "loading"
    : session
      ? "authenticated"
      : "unauthenticated";

  return {
    session,
    user: session?.user ?? null,
    status,
    isPending,
    isAuthenticated: status === "authenticated",
    refetch,
  };
}