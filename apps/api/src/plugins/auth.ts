import type { FastifyReply, FastifyRequest } from "fastify";

import type { ApiContext } from "../context";
import { sendError } from "./error-envelope";

const SESSION_COOKIE = "agent_cms_session";

export interface AuthenticatedActor {
  source: "session" | "token";
  userId: string;
}

export function getSessionCookieName(): string {
  return SESSION_COOKIE;
}

export function setSessionCookie(reply: FastifyReply, sessionId: string) {
  reply.setCookie(SESSION_COOKIE, sessionId, {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
  });
}

export function clearSessionCookie(reply: FastifyReply) {
  reply.clearCookie(SESSION_COOKIE, {
    path: "/",
  });
}

async function authenticate(
  context: ApiContext,
  request: FastifyRequest,
): Promise<AuthenticatedActor | null> {
  const authorization = request.headers.authorization;
  if (authorization?.startsWith("Bearer ")) {
    const token = authorization.slice("Bearer ".length);
    const match = await context.repositories.tokens.validate(token);
    if (match) {
      return {
        source: "token",
        userId: match.userId,
      };
    }
  }

  const sessionId = request.cookies[SESSION_COOKIE];
  if (!sessionId) {
    return null;
  }

  const session = await context.repositories.users.getSession(sessionId);
  if (!session) {
    return null;
  }

  return {
    source: "session",
    userId: session.userId,
  };
}

export async function requireApiAuth(
  context: ApiContext,
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<AuthenticatedActor | undefined> {
  const actor = await authenticate(context, request);
  if (!actor) {
    return sendError(reply, 401, "auth_required", "Authentication is required.");
  }
  return actor;
}

export async function requireUiAuth(
  context: ApiContext,
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<AuthenticatedActor | undefined> {
  const actor = await authenticate(context, request);
  if (!actor || actor.source !== "session") {
    return reply.redirect("/ops/login");
  }
  return actor;
}
