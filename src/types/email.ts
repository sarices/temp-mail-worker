export interface EmailRow {
  id: string;
  message_id: string | null;
  from_email: string;
  from_name: string | null;
  to_email: string;
  subject: string;
  text_content: string | null;
  html_content: string | null;
  text_preview: string | null;
  received_at: string;
  sent_at: string | null;
  has_attachments: number;
  attachment_count: number;
  headers_json: string | null;
  created_at: string;
}

export interface NewEmailRecord {
  id: string;
  messageId: string | null;
  fromEmail: string;
  fromName: string | null;
  toEmail: string;
  subject: string;
  textContent: string | null;
  htmlContent: string | null;
  textPreview: string | null;
  receivedAt: string;
  sentAt: string | null;
  hasAttachments: number;
  attachmentCount: number;
  headersJson: string | null;
  createdAt: string;
}

export interface EmailListQuery {
  from: string | undefined;
  to: string | undefined;
  limit: number;
  offset: number;
}

export interface ParsedEmail {
  fromEmail: string;
  fromName: string | null;
  toEmail: string;
  subject: string;
  textContent: string | null;
  htmlContent: string | null;
  textPreview: string | null;
  sentAt: string | null;
  messageId: string | null;
  hasAttachments: number;
  attachmentCount: number;
  headersJson: string | null;
}
