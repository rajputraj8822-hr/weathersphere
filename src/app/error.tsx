"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[WeatherSphere error boundary]", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="flex flex-col items-center gap-4"
      >
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-rose-500/15 border border-rose-500/25">
          <AlertTriangle className="h-9 w-9 text-rose-400" />
        </div>
        <h1 className="font-display text-2xl font-bold text-white">
          Something went wrong
        </h1>
        <p className="max-w-sm text-sm text-white/50">
          {error.message || "An unexpected error occurred. Please try again."}
        </p>
        {error.digest && (
          <p className="text-xs text-white/25">Error ID: {error.digest}</p>
        )}
        <Button
          onClick={reset}
          className="mt-2 bg-sky-500 hover:bg-sky-400 text-white border-0"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Try again
        </Button>
      </motion.div>
    </div>
  );
}
