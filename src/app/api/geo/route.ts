import { NextRequest, NextResponse } from "next/server";
import { geocodeCity, reverseGeocode } from "@/lib/weather";
import { rateLimit, rateLimitExceeded } from "@/lib/rate-limit";
import type { ApiResponse, GeoSearchResult } from "@/types/weather";

export const runtime = "nodejs";

/**
 * GET /api/geo?q={city+name}           → city name autocomplete (up to 5 results)
 * GET /api/geo?lat={lat}&lon={lon}     → reverse geocode a coordinate
 *
 * Server-side proxy — keeps the OWM API key off the client.
 */
export async function GET(request: NextRequest): Promise<NextResponse | Response> {
  const { success, retryAfter } = rateLimit(request, { limit: 30, window: 60 });
  if (!success) return rateLimitExceeded(retryAfter);

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");
  const latStr = searchParams.get("lat");
  const lonStr = searchParams.get("lon");

  // ── Reverse geocoding mode ──────────────────────────────────────────────
  if (latStr && lonStr) {
    const lat = parseFloat(latStr);
    const lon = parseFloat(lonStr);

    if (isNaN(lat) || isNaN(lon)) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: "lat and lon must be valid numbers" },
        { status: 400 }
      );
    }

    try {
      const result = await reverseGeocode(lat, lon);
      return NextResponse.json<ApiResponse<GeoSearchResult | null>>(
        { success: true, data: result },
        { headers: { "Cache-Control": "public, s-maxage=3600" } }
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      console.error("[/api/geo reverse]", message);
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: "Reverse geocoding failed", code: "OWM_GEO_ERROR" },
        { status: 502 }
      );
    }
  }

  // ── City search mode ────────────────────────────────────────────────────
  if (!q || q.trim().length < 2) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: "Provide ?q=<city> (min 2 chars) or ?lat=&lon=" },
      { status: 400 }
    );
  }

  try {
    const results = await geocodeCity(q.trim(), 5);
    return NextResponse.json<ApiResponse<GeoSearchResult[]>>(
      { success: true, data: results },
      { headers: { "Cache-Control": "public, s-maxage=3600" } }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[/api/geo search]", message);
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: "Geocoding search failed", code: "OWM_GEO_ERROR" },
      { status: 502 }
    );
  }
}
