import { NextRequest, NextResponse } from "next/server";
import { BACKEND } from "@/lib/backend";
import { getSessionToken } from "@/lib/session";

export async function GET(req: NextRequest) {
  const token = getSessionToken(req);
  if (!token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const res = await fetch(`${BACKEND}/settings`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json().catch(() => null);
  return NextResponse.json(data, { status: res.status });
}
