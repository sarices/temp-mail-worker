import PostalMime from "postal-mime";
import type { ParsedEmail } from "../types/email";

const PREVIEW_MAX_LENGTH = 200;
const HEADER_WHITELIST = [
  "message-id",
  "date",
  "from",
  "to",
  "subject",
  "reply-to",
];

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function getAddressText(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }
  if (
    value &&
    typeof value === "object" &&
    "address" in value &&
    typeof (value as { address?: unknown }).address === "string"
  ) {
    return (value as { address: string }).address;
  }
  return "";
}

function extractFromName(value: unknown): string | null {
  if (value && typeof value === "object" && "name" in value) {
    const name = (value as { name?: unknown }).name;
    if (typeof name === "string" && name.trim().length > 0) {
      return name.trim();
    }
  }
  return null;
}

function toIsoOrNull(value: unknown): string | null {
  if (typeof value !== "string" || value.trim().length === 0) {
    return null;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return date.toISOString();
}

function extractPreview(
  textContent: string | null,
  htmlContent: string | null,
): string | null {
  const source = textContent ?? htmlContent;
  if (!source) {
    return null;
  }
  const normalized = source.replace(/\s+/g, " ").trim();
  if (normalized.length === 0) {
    return null;
  }
  return normalized.slice(0, PREVIEW_MAX_LENGTH);
}

function filterHeaders(headers: Headers): Record<string, string> {
  const result: Record<string, string> = {};
  for (const key of HEADER_WHITELIST) {
    const value = headers.get(key);
    if (value) {
      result[key] = value;
    }
  }
  return result;
}

export async function parseInboundEmail(
  message: ForwardableEmailMessage,
): Promise<ParsedEmail> {
  const parser = new PostalMime();
  const parsed = await parser.parse(message.raw);

  const fromRaw = getAddressText(parsed.from);
  const toRaw = getAddressText(
    Array.isArray(parsed.to) ? parsed.to[0] : parsed.to,
  );

  const fromEmail = normalizeEmail(fromRaw);
  const toEmail = normalizeEmail(toRaw);

  if (!fromEmail || !toEmail) {
    throw new Error("邮件解析失败：发件人或收件人为空");
  }

  const attachments = Array.isArray(parsed.attachments)
    ? parsed.attachments
    : [];
  const hasAttachments = attachments.length > 0 ? 1 : 0;

  const textContent =
    typeof parsed.text === "string" && parsed.text.length > 0
      ? parsed.text
      : null;
  const htmlContent =
    typeof parsed.html === "string" && parsed.html.length > 0
      ? parsed.html
      : null;

  const headersJson = JSON.stringify(filterHeaders(message.headers));

  return {
    fromEmail,
    fromName: extractFromName(parsed.from),
    toEmail,
    subject: typeof parsed.subject === "string" ? parsed.subject : "",
    textContent,
    htmlContent,
    textPreview: extractPreview(textContent, htmlContent),
    sentAt: toIsoOrNull(typeof parsed.date === "string" ? parsed.date : null),
    messageId: typeof parsed.messageId === "string" ? parsed.messageId : null,
    hasAttachments,
    attachmentCount: attachments.length,
    headersJson,
  };
}
