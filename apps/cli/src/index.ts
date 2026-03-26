import { pathToFileURL } from "node:url";

import { ok } from "../../../packages/domain/src/contracts/result-envelope";
import { SiteplaneClient } from "../../../packages/sdk/src/client";
import { loadClientConfig } from "../../../packages/sdk/src/config";
import { SiteplaneConfigError } from "../../../packages/sdk/src/errors";
import { type CliCommandContext, type CliRuntime, createDefaultRuntime } from "./command-context";
import { runAssetsList } from "./commands/assets/list";
import { runAssetsUpload } from "./commands/assets/upload";
import { runAuthBootstrap } from "./commands/auth/bootstrap";
import { runBackupsCreate } from "./commands/backups/create";
import { runBackupsList } from "./commands/backups/list";
import { runBackupsRestore } from "./commands/backups/restore";
import { runDocsList } from "./commands/docs/list";
import { runDocsUpsert } from "./commands/docs/upsert";
import { runNavigationApply } from "./commands/navigation/apply";
import { runNavigationGet } from "./commands/navigation/get";
import { runPagesList } from "./commands/pages/list";
import { runPagesUpsert } from "./commands/pages/upsert";
import { runPostsList } from "./commands/posts/list";
import { runPostsUpsert } from "./commands/posts/upsert";
import { runPreviewsCreate } from "./commands/previews/create";
import { runPreviewsList } from "./commands/previews/list";
import { runReleasesList } from "./commands/releases/list";
import { runReleasesPublish } from "./commands/releases/publish";
import { runReleasesRollback } from "./commands/releases/rollback";
import { runSiteSettingsGet } from "./commands/site-settings/get";
import { runSiteSettingsPut } from "./commands/site-settings/put";
import { runSiteInspect } from "./commands/site/inspect";
import { runThemeGetFile } from "./commands/theme/get-file";
import { runThemeList } from "./commands/theme/list";
import { runThemePutFile } from "./commands/theme/put-file";
import { getStringOption, hasFlag, parseCliArgs } from "./options";
import { writeError } from "./output/errors";
import { writeJson } from "./output/json";

type CommandHandler = (
  options: Record<string, boolean | string>,
  context: CliCommandContext,
) => Promise<unknown>;

const commandHandlers: Record<string, CommandHandler> = {
  "assets list": runAssetsList,
  "assets upload": runAssetsUpload,
  "auth bootstrap": runAuthBootstrap,
  "backups create": runBackupsCreate,
  "backups list": runBackupsList,
  "backups restore": runBackupsRestore,
  "docs list": runDocsList,
  "docs upsert": runDocsUpsert,
  "navigation apply": runNavigationApply,
  "navigation get": runNavigationGet,
  "pages list": runPagesList,
  "pages upsert": runPagesUpsert,
  "posts list": runPostsList,
  "posts upsert": runPostsUpsert,
  "previews create": runPreviewsCreate,
  "previews list": runPreviewsList,
  "releases list": runReleasesList,
  "releases publish": runReleasesPublish,
  "releases rollback": runReleasesRollback,
  "site inspect": runSiteInspect,
  "site-settings get": runSiteSettingsGet,
  "site-settings put": runSiteSettingsPut,
  "theme get-file": runThemeGetFile,
  "theme list": runThemeList,
  "theme put-file": runThemePutFile,
};

function renderHelp() {
  return {
    commands: Object.keys(commandHandlers).sort(),
    globalOptions: ["--base-url", "--token", "--config", "--help"],
  };
}

export async function runCli(
  argv: string[],
  runtime: CliRuntime = createDefaultRuntime(),
): Promise<number> {
  try {
    const parsed = parseCliArgs(argv);

    if (hasFlag(parsed.options, "help") || parsed.positionals.length === 0) {
      writeJson(runtime.stdout, ok(renderHelp()));
      return 0;
    }

    const commandKey = parsed.positionals.slice(0, 2).join(" ");
    const handler = commandHandlers[commandKey];

    if (!handler) {
      throw new SiteplaneConfigError(`Unknown command '${commandKey}'.`, renderHelp());
    }

    const config = await loadClientConfig({
      baseUrl: getStringOption(parsed.options, "base-url"),
      configPath: getStringOption(parsed.options, "config"),
      cwd: runtime.cwd,
      env: runtime.env,
      homeDir: runtime.homeDir,
      token: getStringOption(parsed.options, "token"),
    });
    const client = new SiteplaneClient({
      baseUrl: config.baseUrl,
      fetchImpl: runtime.fetchImpl,
      token: config.token,
    });
    const result = await handler(parsed.options, {
      client,
      config,
      runtime,
    });

    writeJson(runtime.stdout, ok(result));
    return 0;
  } catch (error) {
    writeError(runtime.stderr, error);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await runCli(process.argv.slice(2));
}
