import { describe, expect, it } from "vitest";
import { parseInboundEmail } from "../../src/modules/mail-parser";

function createMessage(
  raw: string,
  headersInit: Record<string, string>,
): ForwardableEmailMessage {
  const headers = new Headers(headersInit);

  return {
    from: "alice@example.com",
    to: "bob@example.com",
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

describe("parseInboundEmail", () => {
  it("解析邮件并生成预览与头白名单", async () => {
    const raw = [
      "From: Alice <Alice@Example.com>",
      "To: Bob <Bob@Example.com>",
      "Subject: test mail",
      "Date: Tue, 24 Mar 2026 10:00:00 +0000",
      "Message-ID: <msg-001@example.com>",
      "Content-Type: text/plain; charset=utf-8",
      "",
      "这是一封测试邮件。",
    ].join("\r\n");

    const parsed = await parseInboundEmail(
      createMessage(raw, {
        from: "Alice <Alice@Example.com>",
        to: "Bob <Bob@Example.com>",
        subject: "test mail",
        date: "Tue, 24 Mar 2026 10:00:00 +0000",
        "message-id": "<msg-001@example.com>",
      }),
    );

    expect(parsed.fromEmail).toBe("alice@example.com");
    expect(parsed.toEmail).toBe("bob@example.com");
    expect(parsed.subject).toBe("test mail");
    expect(parsed.textPreview).toContain("这是一封测试邮件");
    expect(parsed.messageId).toBe("<msg-001@example.com>");
    expect(parsed.attachmentCount).toBe(0);
    expect(parsed.headersJson).toContain("message-id");
  });
});
