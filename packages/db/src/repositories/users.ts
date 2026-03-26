import { type CmsStateStore, createSession, createUser, verifyPassword } from "../state";

export class UsersRepository {
  constructor(private readonly store: CmsStateStore) {}

  async bootstrap(email: string, password: string) {
    return this.store.write((state) => {
      const existing = Object.values(state.users)[0];
      if (existing) {
        return existing;
      }

      const user = createUser(email, password);
      state.users[user.id] = user;
      return user;
    });
  }

  async verifyCredentials(email: string, password: string) {
    return this.store.read((state) => {
      const user = Object.values(state.users).find((entry) => entry.email === email);
      if (!user || !verifyPassword(password, user.passwordHash)) {
        return null;
      }
      return user;
    });
  }

  async createSessionForUser(email: string, password: string) {
    return this.store.write((state) => {
      const user = Object.values(state.users).find((entry) => entry.email === email);
      if (!user || !verifyPassword(password, user.passwordHash)) {
        throw new Error("Invalid email or password.");
      }

      const session = createSession(user.id);
      state.sessions[session.id] = session;
      return session;
    });
  }

  async getSession(sessionId: string) {
    return this.store.read((state) => {
      const session = state.sessions[sessionId];
      if (!session) {
        return null;
      }
      if (new Date(session.expiresAt).getTime() < Date.now()) {
        return null;
      }
      return session;
    });
  }

  async clearSession(sessionId: string) {
    return this.store.write((state) => {
      delete state.sessions[sessionId];
    });
  }
}
