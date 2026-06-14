import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { favorites } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import type { ApiResponse } from "@/types/weather";
import type { Favorite } from "@/db/schema";

async function getSession(req: NextRequest) {
  return auth.api.getSession({ headers: req.headers });
}

const addSchema = z.object({
  cityName: z.string().min(1),
  country: z.string().min(1),
  countryCode: z.string().length(2),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
});

/** GET /api/favorites — list the authenticated user's favourites */
export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session?.user) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: "Unauthenticated", code: "UNAUTHENTICATED" },
      { status: 401 }
    );
  }

  const rows = await db.query.favorites.findMany({
    where: eq(favorites.userId, session.user.id),
    orderBy: (t, { asc }) => [asc(t.sortOrder), asc(t.createdAt)],
  });

  return NextResponse.json<ApiResponse<Favorite[]>>({ success: true, data: rows });
}

/** POST /api/favorites — add a city */
export async function POST(req: NextRequest) {
  const session = await getSession(req);
  if (!session?.user) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: "Unauthenticated", code: "UNAUTHENTICATED" },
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

  const { cityName, country, countryCode, lat, lon } = parsed.data;

  // Check for duplicate (same user + lat/lon)
  const existing = await db.query.favorites.findFirst({
    where: and(
      eq(favorites.userId, session.user.id),
      eq(favorites.cityName, cityName)
    ),
  });

  if (existing) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: "duplicate: city already in favourites" },
      { status: 409 }
    );
  }

  const [row] = await db
    .insert(favorites)
    .values({ userId: session.user.id, cityName, country, countryCode, lat, lon })
    .returning();

  return NextResponse.json<ApiResponse<Favorite>>(
    { success: true, data: row },
    { status: 201 }
  );
}

/** DELETE /api/favorites?id={favoriteId} — remove a city */
export async function DELETE(req: NextRequest) {
  const session = await getSession(req);
  if (!session?.user) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: "Unauthenticated", code: "UNAUTHENTICATED" },
      { status: 401 }
    );
  }

  const id = new URL(req.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: "Missing ?id param" },
      { status: 400 }
    );
  }

  await db
    .delete(favorites)
    .where(and(eq(favorites.id, id), eq(favorites.userId, session.user.id)));

  return NextResponse.json<ApiResponse<null>>({ success: true, data: null });
}
