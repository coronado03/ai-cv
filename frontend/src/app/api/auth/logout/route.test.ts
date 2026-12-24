import { POST } from "./route";
import { SESSION_COOKIE } from "@/lib/session";

describe("POST /api/auth/logout", () => {
  it("clears the session cookie", async () => {
    const res = await POST();
    const data = await res.json();

    expect(data).toEqual({ success: true });

    const setCookie = res.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain(`${SESSION_COOKIE}=`);
    expect(setCookie.toLowerCase()).toMatch(/expires=thu, 01 jan 1970/);
  });
});
