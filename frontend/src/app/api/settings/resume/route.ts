import { NextRequest, NextResponse } from "next/server";

const BACKEND = process.env.BACKEND_URL ?? "http://localhost:3001";

export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization") ?? "";
  const formData = await req.formData();

  const res = await fetch(`${BACKEND}/settings/resume`, {
    method: "POST",
    headers: { Authorization: token },
    body: formData,
  });
  const data = await res.json().catch(() => null);
  return NextResponse.json(data, { status: res.status });
}
