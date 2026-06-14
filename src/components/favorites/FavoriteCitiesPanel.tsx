"use client";

import Image from "next/image";
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, X, Trash2, Loader2, MapPin } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/providers/AuthProvider";
import { toast } from "sonner";
import type { Favorite } from "@/db/schema";
import type { GeoSearchResult } from "@/types/weather";

interface FavoriteCitiesPanelProps {
  open: boolean;
  onClose: () => void;
  onCitySelect: (city: GeoSearchResult) => void;
}

export function FavoriteCitiesPanel({
  open,
  onClose,
  onCitySelect,
}: FavoriteCitiesPanelProps) {
  const { isAuthenticated } = useAuth();
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchFavorites = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await fetch("/api/favorites");
      const json = await res.json();
      if (json.success) setFavorites(json.data);
    } catch {
      toast.error("Could not load favourites");
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (open && isAuthenticated) fetchFavorites();
  }, [open, isAuthenticated, fetchFavorites]);

  const handleDelete = useCallback(
    async (id: string) => {
      setDeletingId(id);
      // Optimistic remove
      setFavorites((prev) => prev.filter((f) => f.id !== id));
      try {
        const res = await fetch(`/api/favorites?id=${id}`, { method: "DELETE" });
        const json = await res.json();
        if (!json.success) throw new Error(json.error);
        toast.success("Removed from favourites");
      } catch {
        toast.error("Failed to remove — restoring");
        fetchFavorites(); // re-sync
      } finally {
        setDeletingId(null);
      }
    },
    [fetchFavorites]
  );

  const handleSelect = useCallback(
    (fav: Favorite) => {
      onCitySelect({
        name: fav.cityName,
        country: fav.country,
        countryCode: fav.countryCode,
        lat: fav.lat,
        lon: fav.lon,
        label: `${fav.cityName}, ${fav.country}`,
      });
      onClose();
    },
    [onCitySelect, onClose]
  );

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side="right"
        className="w-80 border-white/10 text-white p-0 flex flex-col"
        style={{ background: "oklch(0.15 0.05 255 / 0.92)", backdropFilter: "blur(20px)" }}
      >
        <SheetHeader className="px-5 pt-5 pb-4 border-b border-white/10">
          <SheetTitle className="flex items-center gap-2 font-display text-white">
            <Star className="h-5 w-5 text-amber-400" />
            Favourite Cities
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto scrollbar-none px-3 py-3">
          {!isAuthenticated ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center text-white/50 text-sm px-4">
              <Star className="h-10 w-10 text-white/20" />
              <p>Sign in to save your favourite cities.</p>
            </div>
          ) : loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-white/40" />
            </div>
          ) : favorites.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center text-white/50 text-sm px-4">
              <MapPin className="h-10 w-10 text-white/20" />
              <p>No favourites yet. Search a city and tap ★ to save it.</p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {favorites.map((fav) => (
                <motion.div
                  key={fav.id}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="flex items-center gap-3 rounded-xl p-3 hover:bg-white/8 transition-colors group">
                    <button
                      onClick={() => handleSelect(fav)}
                      className="flex flex-1 items-start gap-3 text-left"
                      aria-label={`Load weather for ${fav.cityName}`}
                    >
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                      <div className="min-w-0">
                        <p className="font-medium text-white truncate">{fav.cityName}</p>
                        <p className="text-xs text-white/45 truncate">
                          {fav.country} · {fav.lat.toFixed(2)}, {fav.lon.toFixed(2)}
                        </p>
                      </div>
                    </button>

                    <button
                      onClick={() => handleDelete(fav.id)}
                      disabled={deletingId === fav.id}
                      className="shrink-0 rounded-lg p-1.5 text-white/30 opacity-0 group-hover:opacity-100 hover:text-rose-400 hover:bg-rose-500/15 transition-all"
                      aria-label={`Remove ${fav.cityName} from favourites`}
                    >
                      {deletingId === fav.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
