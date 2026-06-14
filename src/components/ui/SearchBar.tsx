"use client";

import { useState, useEffect, useRef, useCallback, KeyboardEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, MapPin, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { GeoSearchResult } from "@/types/weather";

interface SearchBarProps {
  onSelect: (city: GeoSearchResult) => void;
  placeholder?: string;
  className?: string;
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export function SearchBar({
  onSelect,
  placeholder = "Search city…",
  className = "",
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeoSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const debouncedQuery = useDebounce(query.trim(), 320);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fetch suggestions
  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    fetch(`/api/geo?q=${encodeURIComponent(debouncedQuery)}`)
      .then((r) => r.json())
      .then((json) => {
        if (cancelled) return;
        if (json.success) {
          setResults(json.data as GeoSearchResult[]);
          setOpen(true);
          setActiveIndex(-1);
        } else {
          setResults([]);
        }
      })
      .catch(() => setResults([]))
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [debouncedQuery]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = useCallback(
    (city: GeoSearchResult) => {
      setQuery("");
      setResults([]);
      setOpen(false);
      setActiveIndex(-1);
      onSelect(city);
      inputRef.current?.blur();
    },
    [onSelect]
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (!open || !results.length) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (i + 1) % results.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => (i - 1 + results.length) % results.length);
      } else if (e.key === "Enter" && activeIndex >= 0) {
        e.preventDefault();
        handleSelect(results[activeIndex]);
      } else if (e.key === "Escape") {
        setOpen(false);
        setActiveIndex(-1);
      }
    },
    [open, results, activeIndex, handleSelect]
  );

  // Scroll active item into view
  useEffect(() => {
    if (activeIndex >= 0 && listRef.current) {
      const item = listRef.current.children[activeIndex] as HTMLElement;
      item?.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex]);

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* Input */}
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-3 h-4 w-4 text-white/40"
          aria-hidden="true"
        />
        <Input
          ref={inputRef}
          id="city-search-input"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls="city-search-listbox"
          aria-activedescendant={activeIndex >= 0 ? `city-result-${activeIndex}` : undefined}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder={placeholder}
          className="
            h-10 w-full rounded-xl border border-white/15 bg-white/8
            pl-9 pr-9 text-sm text-white placeholder:text-white/35
            focus:border-sky-400/60 focus:bg-white/12 focus:ring-0
            transition-all duration-200
          "
          autoComplete="off"
          spellCheck={false}
        />
        <div className="absolute right-3 flex items-center">
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin text-white/40" aria-label="Searching…" />
          ) : query ? (
            <button
              onClick={() => { setQuery(""); setResults([]); setOpen(false); }}
              className="text-white/40 hover:text-white/70 transition-colors"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Dropdown */}
      <AnimatePresence>
        {open && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 top-[calc(100%+6px)] z-50"
          >
            <ul
              ref={listRef}
              id="city-search-listbox"
              role="listbox"
              aria-label="City suggestions"
              className="glass-card overflow-hidden rounded-xl py-1 shadow-xl max-h-64 overflow-y-auto scrollbar-none"
            >
              {results.map((city, i) => (
                <li
                  key={`${city.lat}-${city.lon}-${i}`}
                  id={`city-result-${i}`}
                  role="option"
                  aria-selected={i === activeIndex}
                  onMouseEnter={() => setActiveIndex(i)}
                  onMouseDown={(e) => { e.preventDefault(); handleSelect(city); }}
                  className={`
                    flex cursor-pointer items-center gap-3 px-4 py-2.5 text-sm
                    transition-colors duration-100
                    ${i === activeIndex
                      ? "bg-white/12 text-white"
                      : "text-white/70 hover:bg-white/8 hover:text-white"
                    }
                  `}
                >
                  <MapPin
                    className={`h-3.5 w-3.5 shrink-0 ${i === activeIndex ? "text-sky-400" : "text-white/35"}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <span className="font-medium text-white">{city.name}</span>
                    {city.state && (
                      <span className="text-white/50">, {city.state}</span>
                    )}
                    <span className="text-white/40"> · {city.countryCode}</span>
                  </div>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
