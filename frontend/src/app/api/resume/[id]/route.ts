import { NextRequest, NextResponse } from "next/server";

const BACKEND = process.env.BACKEND_URL ?? "http://localhost:3001";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const token = req.headers.get("authorization") ?? "";
  const res = await fetch(`${BACKEND}/resume/${id}`, {
    method: "DELETE",
    headers: { Authorization: token },
  });
  if (res.status === 204 || res.ok) {
    return NextResponse.json({ success: true });
  }
  const data = await res.json().catch(() => null);
  return NextResponse.json(data, { status: res.status });
}
