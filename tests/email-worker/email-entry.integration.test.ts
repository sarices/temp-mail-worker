import { describe, expect, it, vi } from "vitest";
import { handleEmail } from "../../src/worker/email-entry";
import { createTestEnv } from "../helpers/fake-d1";

function createMessage(
  raw: string,
  headersInit: Record<string, string>,
): ForwardableEmailMessage {
  const headers = new Headers(headersInit);

  return {
    from: headersInit.from ?? "alice@example.com",
    to: headersInit.to ?? "bob@example.com",
    headers,
    raw: new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(raw));
        controller.close();
      },
    }),
    setReject() {
      return;
    },
    forward() {
      return Promise.resolve();
    },
    reply() {
      return Promise.resolve();
    },
  } as unknown as ForwardableEmailMessage;
}

describe("handleEmail 集成", () => {
  it("可将解析结果写入 D1", async () => {
    vi.spyOn(crypto, "randomUUID").mockReturnValue("mail-inserted");
    const env = createTestEnv() as ReturnType<typeof createTestEnv> & {
      __fakeDb: { findById(id: string): Record<string, unknown> | null };
    };

    const raw = [
      "From: Alice <Alice@Example.com>",
      "To: Bob <Bob@Example.com>",
      "Subject: test mail",
      "Date: Tue, 24 Mar 2026 10:00:00 +0000",
      "Message-ID: <msg-insert@example.com>",
      "Content-Type: text/plain; charset=utf-8",
      "",
      "这是一封会入库的测试邮件。",
    ].join("\r\n");

    await handleEmail(
      createMessage(raw, {
        from: "Alice <Alice@Example.com>",
        to: "Bob <Bob@Example.com>",
        subject: "test mail",
        date: "Tue, 24 Mar 2026 10:00:00 +0000",
        "message-id": "<msg-insert@example.com>",
      }),
      env,
    );

    const row = env.__fakeDb.findById("mail-inserted");
    expect(row?.from_email).toBe("alice@example.com");
    expect(row?.to_email).toBe("bob@example.com");
    expect(row?.message_id).toBe("<msg-insert@example.com>");
    expect(row?.text_preview).toContain("这是一封会入库的测试邮件");
  });

  it("缺失 message_id 时仍允许入库", async () => {
    vi.spyOn(crypto, "randomUUID").mockReturnValue("mail-no-message-id");
    const env = createTestEnv() as ReturnType<typeof createTestEnv> & {
      __fakeDb: { findById(id: string): Record<string, unknown> | null };
    };

    const raw = [
      "From: Alice <Alice@Example.com>",
      "To: Bob <Bob@Example.com>",
      "Subject: no-message-id",
      "Content-Type: text/plain; charset=utf-8",
      "",
      "没有 Message-ID 也应允许入库。",
    ].join("\r\n");

    await handleEmail(
      createMessage(raw, {
        from: "Alice <Alice@Example.com>",
        to: "Bob <Bob@Example.com>",
        subject: "no-message-id",
      }),
      env,
    );

    const row = env.__fakeDb.findById("mail-no-message-id");
    expect(row).not.toBeNull();
    expect(row?.message_id).toBeNull();
  });

  it("重复 message_id 时幂等忽略，不产生第二条记录", async () => {
    const firstSpy = vi.spyOn(crypto, "randomUUID");
    firstSpy
      .mockReturnValueOnce("mail-first")
      .mockReturnValueOnce("mail-second");
    const env = createTestEnv() as ReturnType<typeof createTestEnv> & {
      __fakeDb: { getAllRows(): Array<Record<string, unknown>> };
    };

    const raw = [
      "From: Alice <Alice@Example.com>",
      "To: Bob <Bob@Example.com>",
      "Subject: duplicate-mail",
      "Message-ID: <dup-entry@example.com>",
      "Content-Type: text/plain; charset=utf-8",
      "",
      "重复投递正文。",
    ].join("\r\n");

    await handleEmail(
      createMessage(raw, {
        from: "Alice <Alice@Example.com>",
        to: "Bob <Bob@Example.com>",
        subject: "duplicate-mail",
        "message-id": "<dup-entry@example.com>",
      }),
      env,
    );
    await handleEmail(
      createMessage(raw, {
        from: "Alice <Alice@Example.com>",
        to: "Bob <Bob@Example.com>",
        subject: "duplicate-mail",
        "message-id": "<dup-entry@example.com>",
      }),
      env,
    );

    const rows = env.__fakeDb.getAllRows();
    expect(rows).toHaveLength(1);
    expect(rows[0]?.message_id).toBe("<dup-entry@example.com>");
  });

  it("附件只统计不保存内容", async () => {
    vi.spyOn(crypto, "randomUUID").mockReturnValue("mail-attachment");
    const env = createTestEnv() as ReturnType<typeof createTestEnv> & {
      __fakeDb: { findById(id: string): Record<string, unknown> | null };
    };

    const boundary = "boundary42";
    const raw = [
      "From: Alice <alice@example.com>",
      "To: Bob <bob@example.com>",
      "Subject: attachment-mail",
      "MIME-Version: 1.0",
      "Message-ID: <attachment@example.com>",
      `Content-Type: multipart/mixed; boundary="${boundary}"`,
      "",
      `--${boundary}`,
      "Content-Type: text/plain; charset=utf-8",
      "",
      "正文内容。",
      `--${boundary}`,
      "Content-Type: text/plain; charset=utf-8; name=note.txt",
      'Content-Disposition: attachment; filename="note.txt"',
      "Content-Transfer-Encoding: 7bit",
      "",
      "attachment-body",
      `--${boundary}--`,
      "",
    ].join("\r\n");

    await handleEmail(
      createMessage(raw, {
        from: "Alice <alice@example.com>",
        to: "Bob <bob@example.com>",
        subject: "attachment-mail",
        "message-id": "<attachment@example.com>",
      }),
      env,
    );

    const row = env.__fakeDb.findById("mail-attachment");
    expect(row?.has_attachments).toBe(1);
    expect(row?.attachment_count).toBe(1);
    expect(JSON.stringify(row)).not.toContain("attachment-body");
  });
});
