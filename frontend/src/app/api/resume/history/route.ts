import { NextRequest, NextResponse } from "next/server";

const BACKEND = process.env.BACKEND_URL ?? "http://localhost:3001";

export async function GET(req: NextRequest) {
  const token = req.headers.get("authorization") ?? "";
  const res = await fetch(`${BACKEND}/resume/history`, {
    headers: { Authorization: token },
  });
  const data = await res.json().catch(() => null);
  return NextResponse.json(data, { status: res.status });
}

export async function DELETE(req: NextRequest) {
  const token = req.headers.get("authorization") ?? "";
  const res = await fetch(`${BACKEND}/resume/history`, {
    method: "DELETE",
    headers: { Authorization: token },
  });
  if (res.status === 204 || res.ok) {
    return NextResponse.json({ success: true });
  }
  const data = await res.json().catch(() => null);
  return NextResponse.json(data, { status: res.status });
}
