import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { searchHistory } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";
import type { ApiResponse } from "@/types/weather";
import type { SearchHistoryEntry } from "@/db/schema";

const HISTORY_LIMIT = 20;

async function getSession(req: NextRequest) {
  return auth.api.getSession({ headers: req.headers });
}

const addSchema = z.object({
  query: z.string().min(1),
  cityName: z.string().min(1),
  country: z.string().min(1),
  countryCode: z.string().length(2),
  lat: z.number(),
  lon: z.number(),
});

/** GET /api/history — last 20 searches for the authenticated user */
export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session?.user) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: "Unauthenticated" },
      { status: 401 }
    );
  }

  const rows = await db.query.searchHistory.findMany({
    where: eq(searchHistory.userId, session.user.id),
    orderBy: (t, { desc }) => [desc(t.searchedAt)],
    limit: HISTORY_LIMIT,
  });

  return NextResponse.json<ApiResponse<SearchHistoryEntry[]>>({
    success: true,
    data: rows,
  });
}

/** POST /api/history — record a new search; prunes to HISTORY_LIMIT entries */
export async function POST(req: NextRequest) {
  const session = await getSession(req);
  if (!session?.user) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: "Unauthenticated" },
      { status: 401 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = addSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: parsed.error.issues.map((i) => i.message).join(", ") },
      { status: 400 }
    );
  }

  const { query, cityName, country, countryCode, lat, lon } = parsed.data;

  // Insert the new entry
  const [row] = await db
    .insert(searchHistory)
    .values({ userId: session.user.id, query, cityName, country, countryCode, lat, lon })
    .returning();

  // Async trim — delete entries beyond the limit (fire-and-forget)
  db.query.searchHistory
    .findMany({
      where: eq(searchHistory.userId, session.user.id),
      orderBy: (t, { desc }) => [desc(t.searchedAt)],
      columns: { id: true },
    })
    .then(async (all) => {
      if (all.length > HISTORY_LIMIT) {
        const toDelete = all.slice(HISTORY_LIMIT).map((r) => r.id);
        for (const id of toDelete) {
          await db.delete(searchHistory).where(eq(searchHistory.id, id));
        }
      }
    })
    .catch(() => {}); // non-critical

  return NextResponse.json<ApiResponse<SearchHistoryEntry>>(
    { success: true, data: row },
    { status: 201 }
  );
}
