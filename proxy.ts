import { NextResponse, type NextRequest } from "next/server";
import {
  createVisitorId,
  isValidVisitorId,
  VISITOR_COOKIE,
  VISITOR_COOKIE_MAX_AGE,
} from "@/lib/visitor-cookie";

export function proxy(request: NextRequest) {
  const existing = request.cookies.get(VISITOR_COOKIE)?.value;
  const visitorId = isValidVisitorId(existing) ? existing : createVisitorId();
  const needsCookie = visitorId !== existing;

  if (needsCookie) {
    request.cookies.set(VISITOR_COOKIE, visitorId);
  }

  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  if (needsCookie) {
    response.cookies.set({
      name: VISITOR_COOKIE,
      value: visitorId,
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: VISITOR_COOKIE_MAX_AGE,
    });
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|css|js|woff2?)$).*)",
  ],
};
