import { ERROR_CODES } from "../constants/errors";
import { verifyBearerAuth } from "../modules/auth";
import {
  deleteEmailById,
  getEmailById,
  listEmails,
} from "../modules/email-repository";
import {
  deleteSuccessResponse,
  detailResponse,
  errorResponse,
  internalErrorResponse,
  jsonResponse,
  listResponse,
} from "../modules/serializers";
import { validateEmailId, validateListQuery } from "../modules/validators";
import type { Env } from "../types/env";

function parseEmailIdFromPath(pathname: string): string | null {
  const match = pathname.match(/^\/emails\/([^/]+)$/);
  const captured = match?.[1];
  return captured ? decodeURIComponent(captured) : null;
}

export async function handleHttp(
  request: Request,
  env: Env,
): Promise<Response> {
  const auth = verifyBearerAuth(request, env.API_AUTH_SECRET);
  if (!auth.ok) {
    return errorResponse(auth.code, auth.message, auth.status);
  }

  const url = new URL(request.url);

  try {
    if (request.method === "GET" && url.pathname === "/emails") {
      const validated = validateListQuery(url);
      if (!validated.ok) {
        return errorResponse(
          validated.code,
          validated.message,
          validated.status,
        );
      }

      const rows = await listEmails(env, validated.value);
      return listResponse(rows, validated.value.limit, validated.value.offset);
    }

    const emailId = parseEmailIdFromPath(url.pathname);
    if (emailId && request.method === "GET") {
      const validated = validateEmailId(emailId);
      if (!validated.ok) {
        return errorResponse(
          validated.code,
          validated.message,
          validated.status,
        );
      }

      const row = await getEmailById(env, validated.value);
      if (!row) {
        return errorResponse(ERROR_CODES.NOT_FOUND, "邮件不存在", 404);
      }
      return detailResponse(row);
    }

    if (emailId && request.method === "DELETE") {
      const validated = validateEmailId(emailId);
      if (!validated.ok) {
        return errorResponse(
          validated.code,
          validated.message,
          validated.status,
        );
      }

      const deleted = await deleteEmailById(env, validated.value);
      if (!deleted) {
        return errorResponse(ERROR_CODES.NOT_FOUND, "邮件不存在", 404);
      }
      return deleteSuccessResponse(validated.value);
    }

    return jsonResponse(
      { error: { code: ERROR_CODES.NOT_FOUND, message: "路由不存在" } },
      404,
    );
  } catch {
    return internalErrorResponse();
  }
}
