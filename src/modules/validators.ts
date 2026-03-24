import { ERROR_CODES } from "../constants/errors";
import type { EmailListQuery } from "../types/email";

type ValidationError = {
  ok: false;
  status: 400;
  code: typeof ERROR_CODES.INVALID_QUERY;
  message: string;
};

type ValidationOk<T> = { ok: true; value: T };

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function parseNonNegativeInteger(
  value: string | null,
  fallback: number,
  fieldName: string,
): ValidationOk<number> | ValidationError {
  if (value === null) {
    return { ok: true, value: fallback };
  }

  if (!/^\d+$/.test(value)) {
    return {
      ok: false,
      status: 400,
      code: ERROR_CODES.INVALID_QUERY,
      message: `${fieldName} 必须为非负整数`,
    };
  }

  return { ok: true, value: Number(value) };
}

export function validateListQuery(
  url: URL,
): ValidationOk<EmailListQuery> | ValidationError {
  const fromRaw = url.searchParams.get("from");
  const toRaw = url.searchParams.get("to");

  const from = fromRaw ? normalizeEmail(fromRaw) : undefined;
  const to = toRaw ? normalizeEmail(toRaw) : undefined;

  if (!from && !to) {
    return {
      ok: false,
      status: 400,
      code: ERROR_CODES.INVALID_QUERY,
      message: "from 与 to 至少传入一个",
    };
  }

  if (from && to) {
    return {
      ok: false,
      status: 400,
      code: ERROR_CODES.INVALID_QUERY,
      message: "from 与 to 不能同时传入",
    };
  }

  const limitResult = parseNonNegativeInteger(
    url.searchParams.get("limit"),
    20,
    "limit",
  );
  if (!limitResult.ok) {
    return limitResult;
  }

  const offsetResult = parseNonNegativeInteger(
    url.searchParams.get("offset"),
    0,
    "offset",
  );
  if (!offsetResult.ok) {
    return offsetResult;
  }

  const limit = Math.min(limitResult.value, 100);
  const offset = offsetResult.value;

  return {
    ok: true,
    value: {
      from,
      to,
      limit,
      offset,
    },
  };
}

export function validateEmailId(
  id: string,
): ValidationOk<string> | ValidationError {
  if (!id || id.trim().length === 0) {
    return {
      ok: false,
      status: 400,
      code: ERROR_CODES.INVALID_QUERY,
      message: "id 不能为空",
    };
  }

  return { ok: true, value: id.trim() };
}
