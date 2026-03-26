import { saveClientConfig } from "../../../../../packages/sdk/src/config";
import type { CliCommandContext } from "../../command-context";
import { type ParsedCliOptions, requireStringOption } from "../../options";

export async function runAuthBootstrap(options: ParsedCliOptions, context: CliCommandContext) {
  const email = requireStringOption(options, "email");
  const password = requireStringOption(options, "password");
  const result = await context.client.bootstrap(email, password);
  const savedConfig = await saveClientConfig(
    {
      baseUrl: context.config.baseUrl,
      token: result.token,
    },
    {
      configPath: context.config.configPath,
      cwd: context.runtime.cwd,
      homeDir: context.runtime.homeDir,
    },
  );

  return {
    configPath: savedConfig.configPath,
    saved: true,
    ...result,
  };
}
