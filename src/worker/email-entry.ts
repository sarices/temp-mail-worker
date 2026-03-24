import { insertEmail } from "../modules/email-repository";
import { shouldInsertByMessageId } from "../modules/dedup";
import { parseInboundEmail } from "../modules/mail-parser";
import type { Env } from "../types/env";

function createEmailId(): string {
  return crypto.randomUUID();
}

export async function handleEmail(
  message: ForwardableEmailMessage,
  env: Env,
): Promise<void> {
  const parsed = await parseInboundEmail(message);
  const dedupDecision = shouldInsertByMessageId(parsed.messageId, false);

  if (!dedupDecision.shouldInsert) {
    return;
  }

  const now = new Date().toISOString();
  const insertResult = await insertEmail(env, {
    id: createEmailId(),
    messageId: parsed.messageId,
    fromEmail: parsed.fromEmail,
    fromName: parsed.fromName,
    toEmail: parsed.toEmail,
    subject: parsed.subject,
    textContent: parsed.textContent,
    htmlContent: parsed.htmlContent,
    textPreview: parsed.textPreview,
    receivedAt: now,
    sentAt: parsed.sentAt,
    hasAttachments: parsed.hasAttachments,
    attachmentCount: parsed.attachmentCount,
    headersJson: parsed.headersJson,
    createdAt: now,
  });

  if (insertResult.duplicateMessageId) {
    return;
  }
}
