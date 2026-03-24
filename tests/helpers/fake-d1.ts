import type { Env } from "../../src/types/env";
import type { EmailRow } from "../../src/types/email";

type StoredRow = EmailRow;

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

class FakePreparedStatement {
  private values: unknown[] = [];

  constructor(
    private readonly db: FakeD1Database,
    private readonly sql: string,
  ) {}

  bind(...values: unknown[]): FakePreparedStatement {
    this.values = values;
    return this;
  }

  async run(): Promise<{ meta: { changes: number } }> {
    try {
      return await this.db.executeRun(this.sql, this.values);
    } catch (error) {
      return await Promise.reject(error);
    }
  }

  async all<T>(): Promise<{ results: T[] }> {
    return this.db.executeAll<T>(this.sql, this.values);
  }

  async first<T>(): Promise<T | null> {
    return this.db.executeFirst<T>(this.sql, this.values);
  }
}

export class FakeD1Database {
  private readonly rows = new Map<string, StoredRow>();

  prepare(sql: string): FakePreparedStatement {
    return new FakePreparedStatement(this, sql);
  }

  seed(rows: StoredRow[]): void {
    this.rows.clear();
    for (const row of rows) {
      this.rows.set(row.id, clone(row));
    }
  }

  getAllRows(): StoredRow[] {
    return [...this.rows.values()].map((row) => clone(row));
  }

  findById(id: string): StoredRow | null {
    const row = this.rows.get(id);
    return row ? clone(row) : null;
  }

  private findByMessageId(messageId: string): StoredRow | undefined {
    for (const row of this.rows.values()) {
      if (row.message_id === messageId) {
        return row;
      }
    }
    return undefined;
  }

  async executeRun(
    sql: string,
    values: unknown[],
  ): Promise<{ meta: { changes: number } }> {
    if (sql.includes("INSERT INTO emails")) {
      const [
        id,
        messageId,
        fromEmail,
        fromName,
        toEmail,
        subject,
        textContent,
        htmlContent,
        textPreview,
        receivedAt,
        sentAt,
        hasAttachments,
        attachmentCount,
        headersJson,
        createdAt,
      ] = values;

      if (typeof messageId === "string" && this.findByMessageId(messageId)) {
        throw new Error(
          "D1_ERROR: UNIQUE constraint failed: uniq_emails_message_id",
        );
      }

      this.rows.set(String(id), {
        id: String(id),
        message_id: messageId ? String(messageId) : null,
        from_email: String(fromEmail),
        from_name: fromName ? String(fromName) : null,
        to_email: String(toEmail),
        subject: String(subject),
        text_content: textContent ? String(textContent) : null,
        html_content: htmlContent ? String(htmlContent) : null,
        text_preview: textPreview ? String(textPreview) : null,
        received_at: String(receivedAt),
        sent_at: sentAt ? String(sentAt) : null,
        has_attachments: Number(hasAttachments),
        attachment_count: Number(attachmentCount),
        headers_json: headersJson ? String(headersJson) : null,
        created_at: String(createdAt),
      });

      return { meta: { changes: 1 } };
    }

    if (sql.includes("DELETE FROM emails WHERE id = ?")) {
      const id = String(values[0]);
      const existed = this.rows.delete(id);
      return { meta: { changes: existed ? 1 : 0 } };
    }

    throw new Error(`Unsupported run SQL: ${sql}`);
  }

  async executeAll<T>(
    sql: string,
    values: unknown[],
  ): Promise<{ results: T[] }> {
    if (
      !sql.includes("FROM emails") ||
      !sql.includes("ORDER BY received_at DESC")
    ) {
      throw new Error(`Unsupported all SQL: ${sql}`);
    }

    const [fieldValue, limit, offset] = values;
    const fieldName = sql.includes("WHERE from_email = ?")
      ? "from_email"
      : "to_email";

    const filtered = [...this.rows.values()]
      .filter((row) => row[fieldName] === fieldValue)
      .sort((left, right) => right.received_at.localeCompare(left.received_at))
      .slice(Number(offset), Number(offset) + Number(limit))
      .map((row) => clone(row)) as T[];

    return { results: filtered };
  }

  async executeFirst<T>(sql: string, values: unknown[]): Promise<T | null> {
    if (!sql.includes("FROM emails") || !sql.includes("WHERE id = ?")) {
      throw new Error(`Unsupported first SQL: ${sql}`);
    }

    const row = this.rows.get(String(values[0]));
    return row ? (clone(row) as T) : null;
  }
}

export function createTestEnv(rows: EmailRow[] = []): Env {
  const db = new FakeD1Database();
  db.seed(rows);

  return {
    API_AUTH_SECRET: "secret",
    DB: db as unknown as D1Database,
    __fakeDb: db,
  } as Env & { __fakeDb: FakeD1Database };
}

export function createEmailRow(overrides: Partial<EmailRow> = {}): EmailRow {
  return {
    id: overrides.id ?? "mail-1",
    message_id: overrides.message_id ?? "<msg-1@example.com>",
    from_email: overrides.from_email ?? "alice@example.com",
    from_name: overrides.from_name ?? "Alice",
    to_email: overrides.to_email ?? "bob@example.com",
    subject: overrides.subject ?? "测试邮件",
    text_content: overrides.text_content ?? "正文内容",
    html_content: overrides.html_content ?? "<p>正文内容</p>",
    text_preview: overrides.text_preview ?? "正文内容",
    received_at: overrides.received_at ?? "2026-03-24T10:00:00.000Z",
    sent_at: overrides.sent_at ?? "2026-03-24T09:59:00.000Z",
    has_attachments: overrides.has_attachments ?? 0,
    attachment_count: overrides.attachment_count ?? 0,
    headers_json:
      overrides.headers_json ?? '{"message-id":"<msg-1@example.com>"}',
    created_at: overrides.created_at ?? "2026-03-24T10:00:00.000Z",
  };
}
