import { describe, expect, it } from "vitest";
import { handleHttp } from "../../src/worker/http-entry";
import type { Env } from "../../src/types/env";

function createEnv(): Env {
  return {
    API_AUTH_SECRET: "secret",
    DB: {
      prepare() {
        throw new Error("数据库未注入");
      },
    } as unknown as D1Database,
  };
}

describe("handleHttp", () => {
  it("在未授权时返回 401", async () => {
    const response = await handleHttp(
      new Request("https://example.com/emails"),
      createEnv(),
    );
    expect(response.status).toBe(401);
  });

  it("在未知路由时返回 404", async () => {
    const response = await handleHttp(
      new Request("https://example.com/unknown", {
        headers: { authorization: "Bearer secret" },
      }),
      createEnv(),
    );
    expect(response.status).toBe(404);
  });
});
