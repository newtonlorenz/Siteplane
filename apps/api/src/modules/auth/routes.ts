import type { FastifyInstance } from "fastify";

import { ok } from "../../../../../packages/domain/src/contracts/result-envelope";
import type { ApiContext } from "../../context";
import { clearSessionCookie, setSessionCookie } from "../../plugins/auth";
import { sendError } from "../../plugins/error-envelope";

interface AuthBody {
  email?: string;
  password?: string;
}

export async function registerAuthRoutes(app: FastifyInstance, context: ApiContext) {
  app.post<{ Body: AuthBody }>("/api/auth/bootstrap", async (request, reply) => {
    const email = request.body.email?.trim();
    const password = request.body.password;

    if (!email || !password) {
      return sendError(reply, 400, "invalid_input", "Email and password are required.");
    }

    const hasUsers = await context.stateStore.read((state) => Object.keys(state.users).length > 0);
    const user = hasUsers
      ? await context.repositories.users.verifyCredentials(email, password)
      : await context.repositories.users.bootstrap(email, password);

    if (!user) {
      return sendError(reply, 401, "auth_required", "Bootstrap credentials are invalid.");
    }

    const session = await context.repositories.users.createSessionForUser(email, password);
    const issued = await context.repositories.tokens.issueBootstrapToken(user.id);
    setSessionCookie(reply, session.id);

    return reply.send(
      ok({
        token: issued.token,
        user: {
          email: user.email,
          id: user.id,
        },
      }),
    );
  });

  app.post<{ Body: AuthBody }>("/api/auth/login", async (request, reply) => {
    const email = request.body.email?.trim();
    const password = request.body.password;

    if (!email || !password) {
      return sendError(reply, 400, "invalid_input", "Email and password are required.");
    }

    const session = await context.repositories.users
      .createSessionForUser(email, password)
      .catch(() => null);
    if (!session) {
      return sendError(reply, 401, "auth_required", "Invalid email or password.");
    }

    setSessionCookie(reply, session.id);
    return reply.send(ok({ sessionId: session.id }));
  });

  app.post("/api/auth/logout", async (request, reply) => {
    const sessionId = request.cookies.agent_cms_session;
    if (sessionId) {
      await context.repositories.users.clearSession(sessionId);
    }
    clearSessionCookie(reply);
    return reply.send(ok({ loggedOut: true }));
  });
}
