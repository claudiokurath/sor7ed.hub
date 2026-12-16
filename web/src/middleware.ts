import { NextRequest, NextResponse } from "next/server";
import { isDesignPreview } from "./lib/design-preview";
export function middleware(request: NextRequest) {
  if (!isDesignPreview()) return NextResponse.next();
  const blocked = !["GET", "HEAD"].includes(request.method) || /^\/(?:auth|api\/auth|dashboard)(?:\/|$)/.test(request.nextUrl.pathname);
  const response = blocked ? NextResponse.json({ error: "Design preview only. This action is disabled; nothing was saved or sent." }, { status:403 }) : NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}
export const config = { matcher:["/((?!_next/static|_next/image|favicon.ico).*)"] };
