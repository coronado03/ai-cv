import { NextRequest } from "next/server";
import { POST } from "./route";
import { SESSION_COOKIE } from "@/lib/session";

function loginRequest(body: Record<string, unknown>) {
  return new NextRequest(new URL("http://localhost/api/auth/login"), {
    method: "POST",
    body: JSON.stringify(body),
  });
}

describe("POST /api/auth/login", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("sets an httpOnly session cookie and never returns the raw token to the client", async () => {
    jest.spyOn(global, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          access_token: "secret-jwt",
          user: { id: "1", email: "a@b.com" },
        }),
        { status: 200 },
      ),
    );

    const res = await POST(loginRequest({ email: "a@b.com", password: "pw" }));
    const data = await res.json();

    expect(data).toEqual({ user: { id: "1", email: "a@b.com" } });
    expect(JSON.stringify(data)).not.toContain("secret-jwt");

    const cookie = res.cookies.get(SESSION_COOKIE);
    expect(cookie?.value).toBe("secret-jwt");
    expect(cookie?.httpOnly).toBe(true);
    expect(cookie?.sameSite).toBe("lax");
  });

  it("does not set a cookie when the backend rejects the credentials", async () => {
    jest
      .spyOn(global, "fetch")
      .mockResolvedValue(new Response(JSON.stringify({ message: "Invalid credentials" }), { status: 401 }));

    const res = await POST(loginRequest({ email: "a@b.com", password: "wrong" }));

    expect(res.status).toBe(401);
    expect(res.cookies.get(SESSION_COOKIE)).toBeUndefined();
  });
});
