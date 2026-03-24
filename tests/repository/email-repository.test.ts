import { describe, expect, it } from "vitest";
import {
  deleteEmailById,
  getEmailById,
  insertEmail,
  listEmails,
} from "../../src/modules/email-repository";
import { createEmailRow, createTestEnv } from "../helpers/fake-d1";

describe("email-repository", () => {
  it("按 from_email 倒序查询列表", async () => {
    const env = createTestEnv([
      createEmailRow({ id: "mail-1", received_at: "2026-03-24T10:00:00.000Z" }),
      createEmailRow({ id: "mail-2", received_at: "2026-03-24T11:00:00.000Z" }),
      createEmailRow({ id: "mail-3", from_email: "other@example.com" }),
    ]);

    const rows = await listEmails(env, {
      from: "alice@example.com",
      to: undefined,
      limit: 20,
      offset: 0,
    });

    expect(rows.map((row) => row.id)).toEqual(["mail-2", "mail-1"]);
  });

  it("可按 id 查询详情", async () => {
    const env = createTestEnv([createEmailRow({ id: "mail-9" })]);
    const row = await getEmailById(env, "mail-9");

    expect(row?.id).toBe("mail-9");
    expect(row?.text_content).toBe("正文内容");
  });

  it("删除后不可再查询到", async () => {
    const env = createTestEnv([createEmailRow({ id: "mail-4" })]);

    const deleted = await deleteEmailById(env, "mail-4");
    const row = await getEmailById(env, "mail-4");

    expect(deleted).toBe(true);
    expect(row).toBeNull();
  });

  it("重复 message_id 时返回幂等忽略信号", async () => {
    const env = createTestEnv([
      createEmailRow({ id: "mail-1", message_id: "<dup@example.com>" }),
    ]);

    const result = await insertEmail(env, {
      id: "mail-2",
      messageId: "<dup@example.com>",
      fromEmail: "alice@example.com",
      fromName: "Alice",
      toEmail: "bob@example.com",
      subject: "重复邮件",
      textContent: "正文",
      htmlContent: null,
      textPreview: "正文",
      receivedAt: "2026-03-24T12:00:00.000Z",
      sentAt: null,
      hasAttachments: 0,
      attachmentCount: 0,
      headersJson: null,
      createdAt: "2026-03-24T12:00:00.000Z",
    });

    expect(result).toEqual({ inserted: false, duplicateMessageId: true });
  });
});
