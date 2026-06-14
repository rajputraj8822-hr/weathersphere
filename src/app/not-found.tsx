import Link from "next/link";
import { Cloud, Home } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found",
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center">
      <Cloud className="h-20 w-20 text-white/15" />
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-6xl font-bold text-white/20">404</h1>
        <h2 className="font-display text-2xl font-semibold text-white">
          Page not found
        </h2>
        <p className="text-sm text-white/50">
          That page doesn&apos;t exist. Head back to check the forecast.
        </p>
      </div>
      <Link
        href="/"
        className="flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-sky-400"
      >
        <Home className="h-4 w-4" />
        Back to home
      </Link>
    </div>
  );
}
