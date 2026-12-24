import { NextRequest } from "next/server";
import { GET } from "./route";
import { SESSION_COOKIE } from "@/lib/session";

function requestWithCookie(token?: string) {
  return new NextRequest(new URL("http://localhost/api/auth/me"), {
    headers: token ? { cookie: `${SESSION_COOKIE}=${token}` } : {},
  });
}

describe("GET /api/auth/me", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("returns 401 without a session cookie, without calling the backend", async () => {
    const fetchSpy = jest.spyOn(global, "fetch");

    const res = await GET(requestWithCookie());

    expect(res.status).toBe(401);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("forwards the cookie's token as a Bearer header to the backend", async () => {
    jest.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ id: "1", email: "a@b.com" }), {
        status: 200,
      }),
    );

    const res = await GET(requestWithCookie("my-jwt"));
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data).toEqual({ id: "1", email: "a@b.com" });
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/auth/me"),
      expect.objectContaining({
        headers: { Authorization: "Bearer my-jwt" },
      }),
    );
  });

  it("propagates the backend's error status", async () => {
    jest
      .spyOn(global, "fetch")
      .mockResolvedValue(new Response(JSON.stringify({ message: "Not found" }), { status: 404 }));

    const res = await GET(requestWithCookie("stale-jwt"));

    expect(res.status).toBe(404);
  });
});
