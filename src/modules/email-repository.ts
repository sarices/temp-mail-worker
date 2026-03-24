import type { Env } from "../types/env";
import type { EmailListQuery, EmailRow, NewEmailRecord } from "../types/email";

function mapRow(row: Record<string, unknown>): EmailRow {
  return {
    id: String(row.id),
    message_id: row.message_id ? String(row.message_id) : null,
    from_email: String(row.from_email),
    from_name: row.from_name ? String(row.from_name) : null,
    to_email: String(row.to_email),
    subject: String(row.subject),
    text_content: row.text_content ? String(row.text_content) : null,
    html_content: row.html_content ? String(row.html_content) : null,
    text_preview: row.text_preview ? String(row.text_preview) : null,
    received_at: String(row.received_at),
    sent_at: row.sent_at ? String(row.sent_at) : null,
    has_attachments: Number(row.has_attachments),
    attachment_count: Number(row.attachment_count),
    headers_json: row.headers_json ? String(row.headers_json) : null,
    created_at: String(row.created_at),
  };
}

export async function insertEmail(
  env: Env,
  record: NewEmailRecord,
): Promise<{ inserted: boolean; duplicateMessageId: boolean }> {
  try {
    await env.DB.prepare(
      `INSERT INTO emails (
        id, message_id, from_email, from_name, to_email, subject,
        text_content, html_content, text_preview, received_at, sent_at,
        has_attachments, attachment_count, headers_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        record.id,
        record.messageId,
        record.fromEmail,
        record.fromName,
        record.toEmail,
        record.subject,
        record.textContent,
        record.htmlContent,
        record.textPreview,
        record.receivedAt,
        record.sentAt,
        record.hasAttachments,
        record.attachmentCount,
        record.headersJson,
        record.createdAt,
      )
      .run();

    return { inserted: true, duplicateMessageId: false };
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("uniq_emails_message_id")
    ) {
      return { inserted: false, duplicateMessageId: true };
    }
    throw error;
  }
}

export async function listEmails(
  env: Env,
  query: EmailListQuery,
): Promise<EmailRow[]> {
  const fieldName = query.from ? "from_email" : "to_email";
  const fieldValue = query.from ?? query.to;

  const { results } = await env.DB.prepare(
    `SELECT
      id, message_id, from_email, from_name, to_email, subject,
      text_content, html_content, text_preview, received_at, sent_at,
      has_attachments, attachment_count, headers_json, created_at
    FROM emails
    WHERE ${fieldName} = ?
    ORDER BY received_at DESC
    LIMIT ? OFFSET ?`,
  )
    .bind(fieldValue, query.limit, query.offset)
    .all();

  return (results ?? []).map((row) => mapRow(row as Record<string, unknown>));
}

export async function getEmailById(
  env: Env,
  id: string,
): Promise<EmailRow | null> {
  const row = await env.DB.prepare(
    `SELECT
      id, message_id, from_email, from_name, to_email, subject,
      text_content, html_content, text_preview, received_at, sent_at,
      has_attachments, attachment_count, headers_json, created_at
    FROM emails
    WHERE id = ?`,
  )
    .bind(id)
    .first<Record<string, unknown>>();

  if (!row) {
    return null;
  }

  return mapRow(row);
}

export async function deleteEmailById(env: Env, id: string): Promise<boolean> {
  const result = await env.DB.prepare("DELETE FROM emails WHERE id = ?")
    .bind(id)
    .run();
  return (result.meta.changes ?? 0) > 0;
}
