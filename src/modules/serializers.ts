import { ERROR_CODES, type ErrorCode } from "../constants/errors";
import type {
  DeleteResponse,
  EmailDetailResponse,
  EmailListResponse,
} from "../types/api";
import type { EmailRow } from "../types/email";

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
    },
  });
}

export function errorResponse(
  code: ErrorCode,
  message: string,
  status: number,
): Response {
  return jsonResponse(
    {
      error: {
        code,
        message,
      },
    },
    status,
  );
}

export function listResponse(
  rows: EmailRow[],
  limit: number,
  offset: number,
): Response {
  const body: EmailListResponse = {
    items: rows.map((row) => ({
      id: row.id,
      message_id: row.message_id,
      from_email: row.from_email,
      to_email: row.to_email,
      subject: row.subject,
      text_preview: row.text_preview,
      has_attachments: row.has_attachments,
      received_at: row.received_at,
    })),
    pagination: {
      limit,
      offset,
      count: rows.length,
    },
  };

  return jsonResponse(body);
}

export function detailResponse(row: EmailRow): Response {
  const body: EmailDetailResponse = {
    id: row.id,
    message_id: row.message_id,
    from_email: row.from_email,
    from_name: row.from_name,
    to_email: row.to_email,
    subject: row.subject,
    text_content: row.text_content,
    html_content: row.html_content,
    has_attachments: row.has_attachments,
    attachment_count: row.attachment_count,
    received_at: row.received_at,
    sent_at: row.sent_at,
  };

  return jsonResponse(body);
}

export function deleteSuccessResponse(id: string): Response {
  const body: DeleteResponse = {
    success: true,
    id,
  };

  return jsonResponse(body);
}

export function internalErrorResponse(): Response {
  return errorResponse(ERROR_CODES.INTERNAL_ERROR, "服务器内部错误", 500);
}
