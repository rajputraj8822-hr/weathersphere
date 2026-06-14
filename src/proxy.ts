import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

/**
 * Routes that require an authenticated session.
 * Unauthenticated requests are redirected to / with ?authRequired=1
 * so the UI can open the login modal.
 */
const PROTECTED_PREFIXES = ["/favorites", "/dashboard", "/account"];

/**
 * Routes that authenticated users should not visit
 * (login/register) — redirect them home.
 */
const AUTH_ROUTES = ["/login", "/register", "/sign-in", "/sign-up"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  const isAuthRoute = AUTH_ROUTES.some((p) => pathname.startsWith(p));

  // Fast-path: skip session check for ordinary public routes
  if (!isProtected && !isAuthRoute) {
    return NextResponse.next();
  }

  let session: Awaited<ReturnType<typeof auth.api.getSession>> | null = null;
  try {
    session = await auth.api.getSession({ headers: request.headers });
  } catch {
    // Auth service unavailable — fail open for public, fail closed for protected
    if (isProtected) {
      const url = new URL("/", request.url);
      url.searchParams.set("authRequired", "1");
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  const isAuthenticated = !!session?.user;

  // Unauthenticated → protected route: redirect to home with modal hint
  if (isProtected && !isAuthenticated) {
    const url = new URL("/", request.url);
    url.searchParams.set("authRequired", "1");
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  // Authenticated → auth route: redirect home
  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  /**
   * Run proxy on all routes EXCEPT Next.js internals and static assets.
   * Better Auth's /api/auth/* handles its own auth, so it's excluded too.
   */
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?|ttf|otf)).*)",
  ],
};
