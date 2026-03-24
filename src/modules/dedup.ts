export type DedupDecision = {
  shouldInsert: boolean;
  reason: "NO_MESSAGE_ID" | "NEW_MESSAGE_ID" | "DUPLICATE_MESSAGE_ID";
};

export function shouldInsertByMessageId(
  messageId: string | null,
  exists: boolean,
): DedupDecision {
  if (!messageId) {
    return { shouldInsert: true, reason: "NO_MESSAGE_ID" };
  }

  if (exists) {
    return { shouldInsert: false, reason: "DUPLICATE_MESSAGE_ID" };
  }

  return { shouldInsert: true, reason: "NEW_MESSAGE_ID" };
}
