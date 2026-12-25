import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "./lib/auth";
export const config = { matcher: "/admin/:path*" };
export function proxy(req: NextRequest) {
  if (isAdmin(req.headers.get("authorization"))) return NextResponse.next();
  return new NextResponse("No autorizado", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Admin"' } });
}
