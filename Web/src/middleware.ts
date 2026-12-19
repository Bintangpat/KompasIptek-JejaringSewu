import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Ekstrak data sesi dari cookie
  const sessionCookie = request.cookies.get("jejaring_session")?.value;
  const roleCookie = request.cookies.get("jejaring_role")?.value;

  let session: { role?: string; token?: string; userId?: string } | null = null;
  if (sessionCookie) {
    try {
      session = JSON.parse(decodeURIComponent(sessionCookie));
    } catch {
      if (roleCookie) {
        session = { role: roleCookie };
      }
    }
  } else if (roleCookie) {
    session = { role: roleCookie };
  }

  const isAuthenticated = Boolean(session && (session.token || session.role));
  const activeRole = session?.role;

  // 2. Definisi Rute Terlindungi
  const isProtectedRoute =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/bapperida") ||
    pathname.startsWith("/bumdes") ||
    pathname.startsWith("/citizen") ||
    pathname.startsWith("/super-admin");

  const isLoginPage = pathname === "/login";

  // 3. Jika pengguna belum login dan mengakses rute terlindungi -> Alihkan ke /login
  if (isProtectedRoute && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 4. Jika pengguna sudah login dan membuka /login -> Alihkan ke /dashboard
  if (isLoginPage && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // 5. Penegakan Aturan RBAC (Role-Based Access Control)
  if (isAuthenticated && activeRole) {
    // Hak Akses Spesial: SUPER_ADMIN dapat mengakses SELURUH halaman tanpa batasan
    if (activeRole === "SUPER_ADMIN") {
      return NextResponse.next();
    }

    // Pembatasan rute /super-admin: Khusus SUPER_ADMIN
    if (pathname.startsWith("/super-admin") && activeRole !== "SUPER_ADMIN") {
      return getRoleFallbackRedirect(activeRole, request);
    }

    // Pembatasan rute /bapperida: Khusus ADMIN_BAPPERIDA
    if (pathname.startsWith("/bapperida") && activeRole !== "ADMIN_BAPPERIDA") {
      return getRoleFallbackRedirect(activeRole, request);
    }

    // Pembatasan rute /bumdes: Khusus ADMIN_BUMDES
    if (pathname.startsWith("/bumdes") && activeRole !== "ADMIN_BUMDES") {
      return getRoleFallbackRedirect(activeRole, request);
    }

    // Pembatasan rute /citizen: Khusus WARGA, PENGEPUL, UMKM, PENGUMPUL_JUJUR
    const isCitizenRole =
      activeRole === "WARGA" ||
      activeRole === "PENGEPUL" ||
      activeRole === "UMKM" ||
      activeRole === "PENGUMPUL_JUJUR";

    if (pathname.startsWith("/citizen") && !isCitizenRole) {
      return getRoleFallbackRedirect(activeRole, request);
    }
  }

  return NextResponse.next();
}

/**
 * Mengarahkan pengguna ke halaman beranda default sesuai hak akses perannya
 */
function getRoleFallbackRedirect(role: string, request: NextRequest) {
  if (role === "ADMIN_BAPPERIDA") {
    return NextResponse.redirect(new URL("/bapperida/overview", request.url));
  }
  if (role === "ADMIN_BUMDES") {
    return NextResponse.redirect(new URL("/bumdes/overview", request.url));
  }
  if (role === "WARGA" || role === "PENGEPUL" || role === "UMKM" || role === "PENGUMPUL_JUJUR") {
    return NextResponse.redirect(new URL("/citizen/bursa", request.url));
  }
  return NextResponse.redirect(new URL("/login", request.url));
}

// Konfigurasi Matcher: Mengabaikan request API dan aset statis Next.js
export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|woff|woff2)).*)",
  ],
};
