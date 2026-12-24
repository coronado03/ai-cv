import { NextRequest } from "next/server";

export const SESSION_COOKIE = "session_token";

// 7 days, matching backend JWT_EXPIRES_IN.
export const SESSION_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

export function getSessionToken(req: NextRequest) {
  return req.cookies.get(SESSION_COOKIE)?.value;
}
