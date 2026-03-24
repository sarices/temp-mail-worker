CREATE TABLE emails (
  id TEXT PRIMARY KEY,
  message_id TEXT,
  from_email TEXT NOT NULL,
  from_name TEXT,
  to_email TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT '',
  text_content TEXT,
  html_content TEXT,
  text_preview TEXT,
  received_at TEXT NOT NULL,
  sent_at TEXT,
  has_attachments INTEGER NOT NULL DEFAULT 0,
  attachment_count INTEGER NOT NULL DEFAULT 0,
  headers_json TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX idx_emails_from_email ON emails(from_email);
CREATE INDEX idx_emails_to_email ON emails(to_email);
CREATE INDEX idx_emails_received_at ON emails(received_at DESC);
CREATE UNIQUE INDEX uniq_emails_message_id
ON emails(message_id)
WHERE message_id IS NOT NULL;
