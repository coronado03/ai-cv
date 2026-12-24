import { NextRequest, NextResponse } from "next/server";
import { BACKEND } from "@/lib/backend";
import { getSessionToken } from "@/lib/session";

export async function POST(req: NextRequest) {
  const token = getSessionToken(req);
  if (!token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const formData = await req.formData();

  const res = await fetch(`${BACKEND}/settings/resume`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  const data = await res.json().catch(() => null);
  return NextResponse.json(data, { status: res.status });
}
