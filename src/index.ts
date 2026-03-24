import { handleEmail } from "./worker/email-entry";
import { handleHttp } from "./worker/http-entry";
import type { Env } from "./types/env";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return handleHttp(request, env);
  },

  async email(message: ForwardableEmailMessage, env: Env): Promise<void> {
    await handleEmail(message, env);
  },
};
