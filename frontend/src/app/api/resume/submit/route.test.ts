import { NextRequest } from "next/server";
import { POST } from "./route";
import { SESSION_COOKIE } from "@/lib/session";

function submitRequest(token?: string) {
  const formData = new FormData();
  formData.append("resume", new Blob(["pdf-bytes"]), "resume.pdf");
  formData.append("jobDescription", "Senior Engineer");

  return new NextRequest(new URL("http://localhost/api/resume/submit"), {
    method: "POST",
    headers: token ? { cookie: `${SESSION_COOKIE}=${token}` } : {},
    body: formData,
  });
}

describe("POST /api/resume/submit", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("returns 401 without a session cookie, without calling the backend", async () => {
    const fetchSpy = jest.spyOn(global, "fetch");

    const res = await POST(submitRequest());

    expect(res.status).toBe(401);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("forwards the multipart body and Bearer token to the backend", async () => {
    jest
      .spyOn(global, "fetch")
      .mockResolvedValue(new Response(JSON.stringify({ aiOutput: "tailored" }), { status: 201 }));

    const res = await POST(submitRequest("my-jwt"));
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data).toEqual({ aiOutput: "tailored" });

    const [, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(init.headers).toEqual({ Authorization: "Bearer my-jwt" });
    expect(init.body).toBeInstanceOf(FormData);
    expect(init.body.get("jobDescription")).toBe("Senior Engineer");
  });
});
