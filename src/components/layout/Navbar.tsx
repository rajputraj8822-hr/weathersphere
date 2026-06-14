"use client";

import Link from "next/link";
import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cloud, LogIn, LogOut, User, Star, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/ui/SearchBar";
import { useAuth } from "@/components/providers/AuthProvider";
import { signOut } from "@/lib/auth-client";
import { toast } from "sonner";
import type { GeoSearchResult } from "@/types/weather";

interface NavbarProps {
  onCitySelect: (city: GeoSearchResult) => void;
  onAuthClick: () => void;
  onFavoritesClick: () => void;
}

export function Navbar({ onCitySelect, onAuthClick, onFavoritesClick }: NavbarProps) {
  const { isAuthenticated, user, isPending } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = useCallback(async () => {
    setSigningOut(true);
    try {
      await signOut();
      toast.success("Signed out successfully");
    } catch {
      toast.error("Failed to sign out");
    } finally {
      setSigningOut(false);
    }
  }, []);

  return (
    <header className="glass-navbar sticky top-0 z-50 w-full">
      <nav className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-white transition-opacity hover:opacity-80"
          aria-label="WeatherSphere home"
        >
          <motion.div
            animate={{ rotate: [0, 15, -15, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Cloud className="h-7 w-7 text-sky-400" aria-hidden="true" />
          </motion.div>
          <span
            className="hidden font-display text-lg font-bold tracking-tight text-white sm:block"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Weather<span className="text-sky-400">Sphere</span>
          </span>
        </Link>

        {/* Search bar — grows to fill space */}
        <div className="flex-1 max-w-xl">
          <SearchBar
            onSelect={(city) => {
              onCitySelect(city);
              setMobileOpen(false);
            }}
            placeholder="Search any city…"
          />
        </div>

        {/* Desktop actions */}
        <div className="hidden items-center gap-2 sm:flex">
          {isAuthenticated && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onFavoritesClick}
              className="text-white/70 hover:text-white hover:bg-white/10"
              aria-label="Favourite cities"
              id="nav-favorites-btn"
            >
              <Star className="h-4 w-4 mr-1.5" />
              <span className="hidden lg:inline">Favourites</span>
            </Button>
          )}

          {isPending ? (
            <div className="h-8 w-20 animate-shimmer rounded-md" />
          ) : isAuthenticated ? (
            <div className="flex items-center gap-2">
              <span className="hidden text-xs text-white/50 lg:block truncate max-w-[120px]">
                {(user as { email?: string } | null)?.email}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                disabled={signingOut}
                className="text-white/70 hover:text-white hover:bg-white/10"
                id="nav-signout-btn"
              >
                <LogOut className="h-4 w-4 mr-1.5" />
                Sign out
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              onClick={onAuthClick}
              className="bg-sky-500 hover:bg-sky-400 text-white border-0"
              id="nav-signin-btn"
            >
              <LogIn className="h-4 w-4 mr-1.5" />
              Sign in
            </Button>
          )}
        </div>

        {/* Mobile hamburger */}
        <Button
          variant="ghost"
          size="icon"
          className="sm:hidden text-white/70 hover:text-white hover:bg-white/10"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle menu"
          id="nav-mobile-menu-btn"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </nav>

      {/* Mobile dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-white/10 sm:hidden"
          >
            <div className="flex flex-col gap-2 px-4 py-4">
              {isAuthenticated && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { onFavoritesClick(); setMobileOpen(false); }}
                  className="justify-start text-white/70 hover:text-white hover:bg-white/10"
                >
                  <Star className="h-4 w-4 mr-2" /> Favourites
                </Button>
              )}
              {isPending ? null : isAuthenticated ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="justify-start text-white/70 hover:text-white hover:bg-white/10"
                >
                  <LogOut className="h-4 w-4 mr-2" /> Sign out
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={() => { onAuthClick(); setMobileOpen(false); }}
                  className="justify-start bg-sky-500 hover:bg-sky-400 text-white border-0"
                >
                  <LogIn className="h-4 w-4 mr-2" /> Sign in
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
