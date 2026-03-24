import { describe, expect, it } from "vitest";
import { handleHttp } from "../../src/worker/http-entry";
import { createEmailRow, createTestEnv } from "../helpers/fake-d1";

describe("handleHttp 集成", () => {
  it("列表接口只返回摘要字段并按 received_at 倒序", async () => {
    const env = createTestEnv([
      createEmailRow({ id: "mail-1", received_at: "2026-03-24T10:00:00.000Z" }),
      createEmailRow({
        id: "mail-2",
        received_at: "2026-03-24T11:00:00.000Z",
        text_content: "更长正文",
      }),
    ]);

    const response = await handleHttp(
      new Request("https://example.com/emails?from=alice@example.com", {
        headers: { authorization: "Bearer secret" },
      }),
      env,
    );

    expect(response.status).toBe(200);
    const body = (await response.json()) as {
      items: Array<Record<string, unknown>>;
      pagination: { count: number };
    };

    expect(body.items.map((item) => item.id)).toEqual(["mail-2", "mail-1"]);
    expect(body.items[0]).not.toHaveProperty("text_content");
    expect(body.pagination.count).toBe(2);
  });

  it("详情接口返回完整正文", async () => {
    const env = createTestEnv([
      createEmailRow({
        id: "mail-detail",
        text_content: "完整正文",
        html_content: "<p>完整正文</p>",
      }),
    ]);

    const response = await handleHttp(
      new Request("https://example.com/emails/mail-detail", {
        headers: { authorization: "Bearer secret" },
      }),
      env,
    );

    expect(response.status).toBe(200);
    const body = (await response.json()) as Record<string, unknown>;
    expect(body.id).toBe("mail-detail");
    expect(body.text_content).toBe("完整正文");
  });

  it("删除接口成功后再次查询返回 404", async () => {
    const env = createTestEnv([createEmailRow({ id: "mail-delete" })]);

    const deleteResponse = await handleHttp(
      new Request("https://example.com/emails/mail-delete", {
        method: "DELETE",
        headers: { authorization: "Bearer secret" },
      }),
      env,
    );

    const getResponse = await handleHttp(
      new Request("https://example.com/emails/mail-delete", {
        headers: { authorization: "Bearer secret" },
      }),
      env,
    );

    expect(deleteResponse.status).toBe(200);
    expect(getResponse.status).toBe(404);
  });

  it("非法查询参数返回统一错误结构", async () => {
    const env = createTestEnv();

    const response = await handleHttp(
      new Request(
        "https://example.com/emails?from=a@example.com&to=b@example.com",
        {
          headers: { authorization: "Bearer secret" },
        },
      ),
      env,
    );

    expect(response.status).toBe(400);
    const body = (await response.json()) as {
      error: { code: string; message: string };
    };
    expect(body.error.code).toBe("INVALID_QUERY");
  });
});
