import { NextRequest, NextResponse } from "next/server";
import { fetchForecast } from "@/lib/weather";
import { rateLimit, rateLimitExceeded } from "@/lib/rate-limit";
import type { ApiResponse } from "@/types/weather";

export const runtime = "nodejs";

/**
 * GET /api/weather/forecast?lat={lat}&lon={lon}
 *
 * Server-side proxy for 5-day / 3-hour forecast data.
 * Returns:
 *  - hourly: next 8 slots (24 h at 3-h intervals)
 *  - daily: 5–7 day daily summaries aggregated from 3-hourly data
 */
export async function GET(request: NextRequest): Promise<NextResponse | Response> {
  const { success, retryAfter } = rateLimit(request, { limit: 60, window: 60 });
  if (!success) return rateLimitExceeded(retryAfter);

  const { searchParams } = new URL(request.url);
  const latStr = searchParams.get("lat");
  const lonStr = searchParams.get("lon");

  if (!latStr || !lonStr) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: "Missing required query params: lat, lon" },
      { status: 400 }
    );
  }

  const lat = parseFloat(latStr);
  const lon = parseFloat(lonStr);

  if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: "lat must be −90..90 and lon must be −180..180" },
      { status: 400 }
    );
  }

  try {
    const data = await fetchForecast(lat, lon);
    return NextResponse.json<ApiResponse<typeof data>>(
      { success: true, data },
      {
        headers: {
          "Cache-Control": "public, s-maxage=600, stale-while-revalidate=300",
        },
      }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[/api/weather/forecast]", message);
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: "Failed to fetch forecast data", code: "OWM_ERROR" },
      { status: 502 }
    );
  }
}
