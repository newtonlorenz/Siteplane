import {
  type CmsStateStore,
  createTokenRecord,
  hashSecret,
  issueTokenValue,
  markTokenUsed,
} from "../state";

export class TokensRepository {
  constructor(private readonly store: CmsStateStore) {}

  async issueBootstrapToken(userId: string, label = "bootstrap") {
    const tokenValue = issueTokenValue();

    const record = await this.store.write((state) => {
      const token = createTokenRecord(userId, label, tokenValue);
      state.tokens[token.id] = token;
      return token;
    });

    return {
      record,
      token: tokenValue,
    };
  }

  async validate(tokenValue: string) {
    return this.store.write((state) => {
      const tokenHash = hashSecret(tokenValue);
      const token = Object.values(state.tokens).find((entry) => entry.tokenHash === tokenHash);

      if (!token) {
        return null;
      }

      markTokenUsed(token);
      return token;
    });
  }
}
