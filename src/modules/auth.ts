import { ERROR_CODES } from "../constants/errors";

export type AuthResult =
  | { ok: true }
  | {
      ok: false;
      status: 401;
      code:
        | typeof ERROR_CODES.UNAUTHORIZED
        | typeof ERROR_CODES.INVALID_AUTH_HEADER;
      message: string;
    };

export function verifyBearerAuth(
  request: Request,
  expectedSecret: string,
): AuthResult {
  const authHeader = request.headers.get("authorization");

  if (!authHeader) {
    return {
      ok: false,
      status: 401,
      code: ERROR_CODES.UNAUTHORIZED,
      message: "缺少 Authorization 请求头",
    };
  }

  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return {
      ok: false,
      status: 401,
      code: ERROR_CODES.INVALID_AUTH_HEADER,
      message: "Authorization 请求头格式错误",
    };
  }

  if (match[1] !== expectedSecret) {
    return {
      ok: false,
      status: 401,
      code: ERROR_CODES.UNAUTHORIZED,
      message: "Bearer Secret 无效",
    };
  }

  return { ok: true };
}
