import type { ErrorCode } from "../constants/errors";

export interface ApiErrorBody {
  error: {
    code: ErrorCode;
    message: string;
  };
}

export interface EmailListItem {
  id: string;
  message_id: string | null;
  from_email: string;
  to_email: string;
  subject: string;
  text_preview: string | null;
  has_attachments: number;
  received_at: string;
}

export interface EmailListResponse {
  items: EmailListItem[];
  pagination: {
    limit: number;
    offset: number;
    count: number;
  };
}

export interface EmailDetailResponse {
  id: string;
  message_id: string | null;
  from_email: string;
  from_name: string | null;
  to_email: string;
  subject: string;
  text_content: string | null;
  html_content: string | null;
  has_attachments: number;
  attachment_count: number;
  received_at: string;
  sent_at: string | null;
}

export interface DeleteResponse {
  success: true;
  id: string;
}
