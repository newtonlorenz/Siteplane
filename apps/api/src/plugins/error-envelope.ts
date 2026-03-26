import type { FastifyReply } from "fastify";

import type { ErrorCode } from "../../../../packages/domain/src/contracts/error-codes";
import { err } from "../../../../packages/domain/src/contracts/result-envelope";

export function sendError(
  reply: FastifyReply,
  statusCode: number,
  code: ErrorCode,
  message: string,
  details?: unknown,
) {
  return reply.status(statusCode).send(err(code, message, details));
}
