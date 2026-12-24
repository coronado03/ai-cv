import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { proxy, config } from "./proxy";
import { SESSION_COOKIE } from "@/lib/session";

describe("proxy matcher", () => {
  it.each(["/dashboard", "/dashboard/foo", "/resume", "/settings", "/results/abc"])(
    "matches protected path %s",
    (url) => {
      expect(unstable_doesMiddlewareMatch({ config, url })).toBe(true);
    },
  );

  it.each(["/", "/login", "/register", "/api/resume/history"])(
    "does not match public path %s",
    (url) => {
      expect(unstable_doesMiddlewareMatch({ config, url })).toBe(false);
    },
  );
});

describe("proxy()", () => {
  it("redirects to /login when the session cookie is missing", () => {
    const req = new NextRequest(new URL("http://localhost/dashboard"));
    const res = proxy(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost/login");
  });

  it("lets the request through when the session cookie is present", () => {
    const req = new NextRequest(new URL("http://localhost/dashboard"), {
      headers: { cookie: `${SESSION_COOKIE}=some-jwt` },
    });
    const res = proxy(req);

    expect(res.headers.get("location")).toBeNull();
  });
});
