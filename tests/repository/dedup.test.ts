import { describe, expect, it } from "vitest";
import { shouldInsertByMessageId } from "../../src/modules/dedup";

describe("shouldInsertByMessageId", () => {
  it("在缺少 message_id 时允许入库", () => {
    expect(shouldInsertByMessageId(null, false)).toEqual({
      shouldInsert: true,
      reason: "NO_MESSAGE_ID",
    });
  });

  it("在存在且未重复时允许入库", () => {
    expect(shouldInsertByMessageId("<msg-1@example.com>", false)).toEqual({
      shouldInsert: true,
      reason: "NEW_MESSAGE_ID",
    });
  });

  it("在重复时返回幂等忽略决策", () => {
    expect(shouldInsertByMessageId("<msg-1@example.com>", true)).toEqual({
      shouldInsert: false,
      reason: "DUPLICATE_MESSAGE_ID",
    });
  });
});
