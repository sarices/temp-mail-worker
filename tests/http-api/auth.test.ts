import { describe, expect, it } from "vitest";
import { verifyBearerAuth } from "../../src/modules/auth";

describe("verifyBearerAuth", () => {
  it("在缺少鉴权头时返回 UNAUTHORIZED", () => {
    const request = new Request("https://example.com/emails");
    const result = verifyBearerAuth(request, "secret");

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe("UNAUTHORIZED");
    }
  });

  it("在格式错误时返回 INVALID_AUTH_HEADER", () => {
    const request = new Request("https://example.com/emails", {
      headers: { authorization: "Token abc" },
    });
    const result = verifyBearerAuth(request, "secret");

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe("INVALID_AUTH_HEADER");
    }
  });

  it("在 secret 正确时通过鉴权", () => {
    const request = new Request("https://example.com/emails", {
      headers: { authorization: "Bearer secret" },
    });
    const result = verifyBearerAuth(request, "secret");

    expect(result).toEqual({ ok: true });
  });
});
