import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/feedback/route";
import { cooldownLeft, detectBrowser, detectOS } from "./feedback";

const valid = {
  feedbackType: "bug",
  subject: "Test",
  message: "Something is wrong",
  userContext: { browser: "Edge", os: "Android", screenResolution: "1x1", timestamp: "2026-01-01T00:00:00Z" },
};

const send = (body: unknown, cookie = "") =>
  POST(new NextRequest("http://localhost/api/feedback", {
    method: "POST",
    headers: cookie ? { cookie } : {},
    body: typeof body === "string" ? body : JSON.stringify(body),
  }));

const github = vi.fn<typeof fetch>();
const created = () => Response.json({ number: 7, html_url: "https://example.test/7" }, { status: 201 });

beforeEach(() => {
  github.mockReset().mockImplementation(async () => created());
  vi.stubGlobal("fetch", github);
  vi.stubEnv("GITHUB_TOKEN", "fake-token");
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("feedback API", () => {
  it("creates an issue and starts the wait", async () => {
    const response = await send(valid);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ success: true, issueNumber: 7 });
    const issue = JSON.parse(github.mock.calls[0][1]?.body as string);
    expect(issue).toMatchObject({ title: "[Feedback] Test", labels: ["bug", "user-feedback"] });
    expect(issue.body).toContain("- **OS:** Android");

    const cookie = response.headers.get("set-cookie") ?? "";
    expect(cookie).toContain("Max-Age=180");
    const second = await send(valid, cookie.split(";")[0]);
    expect(second.status).toBe(429);
    expect(await second.json()).toMatchObject({ resetIn: 3 });
    expect(github).toHaveBeenCalledTimes(1);
  });

  it("ignores contact details sent by an old page", async () => {
    expect((await send({ ...valid, contactInfo: "made-up-contact", consent: true })).status).toBe(200);
    expect(github.mock.calls[0][1]?.body).not.toContain("made-up-contact");
  });

  it("rejects incomplete requests with a 400 and no wait", async () => {
    const bad = [
      "not json", "null", "[]", {},
      { ...valid, feedbackType: "other" },
      { ...valid, subject: "  " },
      { ...valid, subject: 5 },
      { ...valid, subject: "x".repeat(101) },
      { ...valid, message: { a: 1 } },
      { ...valid, message: "ab".repeat(2501) },
      { ...valid, userContext: undefined },
      { ...valid, userContext: { browser: "Edge" } },
    ];
    for (const body of bad) {
      const response = await send(body);
      expect(response.status, JSON.stringify(body)).toBe(400);
      expect(response.headers.get("set-cookie")).toBeNull();
    }
    expect(github).not.toHaveBeenCalled();
  });

  it("hides setup and GitHub problems and starts no wait", async () => {
    const failures = [
      () => github.mockResolvedValueOnce(Response.json({ message: "Bad credentials" }, { status: 401 })),
      () => github.mockResolvedValueOnce(new Response("<html>", { status: 502 })),
      () => github.mockRejectedValueOnce(new Error("network")),
      () => vi.stubEnv("GITHUB_TOKEN", ""),
    ];
    for (const fail of failures) {
      fail();
      const response = await send(valid);
      expect(response.status).toBe(503);
      expect((await response.json()).error).not.toMatch(/github|token|credential|config/i);
      expect(response.headers.get("set-cookie")).toBeNull();
    }
  });
});

describe("cooldownLeft", () => {
  it("ignores missing, expired and impossible values", () => {
    expect([undefined, null, "", "abc", "999", "9999999"].map((value) => cooldownLeft(value, 1000))).toEqual(Array(6).fill(0));
    expect(cooldownLeft("61000", 1000)).toBe(60000);
  });
});

describe("browser detection", () => {
  const webkit = "AppleWebKit/537.36 (KHTML, like Gecko)";
  it.each([
    [`Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${webkit} Chrome/140.0 Safari/537.36 Edg/140.0`, "Edge", "Windows"],
    [`Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${webkit} Chrome/140.0 Safari/537.36 OPR/120.0`, "Opera", "Windows"],
    [`Mozilla/5.0 (Linux; Android 10; K) ${webkit} Chrome/140.0 Mobile Safari/537.36`, "Chrome", "Android"],
    [`Mozilla/5.0 (Linux; Android 10; K) ${webkit} Chrome/140.0 Mobile Safari/537.36 EdgA/140.0`, "Edge", "Android"],
    ["Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1", "Safari", "iOS"],
    ["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15", "Safari", "macOS"],
    ["Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0", "Firefox", "Linux"],
    ["", "Unknown", "Unknown"],
  ])("%s", (userAgent, browser, os) => {
    expect([detectBrowser(userAgent), detectOS(userAgent)]).toEqual([browser, os]);
  });
});
