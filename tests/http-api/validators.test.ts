import { describe, expect, it } from "vitest";
import {
  validateEmailId,
  validateListQuery,
} from "../../src/modules/validators";

describe("validateListQuery", () => {
  it("要求 from 与 to 二选一", () => {
    const result = validateListQuery(new URL("https://example.com/emails"));
    expect(result.ok).toBe(false);
  });

  it("拒绝同时传入 from 和 to", () => {
    const result = validateListQuery(
      new URL("https://example.com/emails?from=a@example.com&to=b@example.com"),
    );
    expect(result.ok).toBe(false);
  });

  it("归一化邮箱并应用默认分页", () => {
    const result = validateListQuery(
      new URL("https://example.com/emails?from=%20Alice%40Example.com%20"),
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toEqual({
        from: "alice@example.com",
        to: undefined,
        limit: 20,
        offset: 0,
      });
    }
  });

  it("限制 limit 最大为 100", () => {
    const result = validateListQuery(
      new URL(
        "https://example.com/emails?to=bob@example.com&limit=200&offset=3",
      ),
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.limit).toBe(100);
      expect(result.value.offset).toBe(3);
    }
  });
});

describe("validateEmailId", () => {
  it("拒绝空 id", () => {
    const result = validateEmailId("   ");
    expect(result.ok).toBe(false);
  });

  it("接受非空 id", () => {
    const result = validateEmailId(" mail-1 ");
    expect(result).toEqual({ ok: true, value: "mail-1" });
  });
});
