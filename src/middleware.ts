import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token as { role?: string } | null;
    const isAdmin = token?.role === "ADMIN" || token?.role === "EDITOR";
    const isAdminPath = req.nextUrl.pathname.startsWith("/admin");
    const isCuentaPath = req.nextUrl.pathname.startsWith("/cuenta");

    if (isAdminPath && !isAdmin) {
      return NextResponse.redirect(new URL("/auth/signin?callbackUrl=/admin", req.url));
    }
    if (isCuentaPath && !token) {
      return NextResponse.redirect(new URL("/auth/signin?callbackUrl=/cuenta", req.url));
    }
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = { matcher: ["/admin/:path*", "/cuenta/:path*"] };
