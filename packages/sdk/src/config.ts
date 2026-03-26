import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, resolve } from "node:path";

export interface SiteplaneClientConfig {
  baseUrl: string;
  token?: string;
}

export interface ResolvedSiteplaneClientConfig extends SiteplaneClientConfig {
  configPath: string;
}

export interface LoadClientConfigOptions {
  baseUrl?: string;
  configPath?: string;
  cwd?: string;
  env?: NodeJS.ProcessEnv;
  homeDir?: string;
  token?: string;
}

const LOCAL_CONFIG_PATH = ".siteplane/config.json";
const GLOBAL_CONFIG_PATH = ".config/siteplane/config.json";

async function pathExists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

function resolvePath(path: string, cwd: string): string {
  return path.startsWith("/") ? path : resolve(cwd, path);
}

export function normalizeBaseUrl(value: string): string {
  return value.replace(/\/+$/, "");
}

export async function resolveConfigPath(
  options: Pick<LoadClientConfigOptions, "configPath" | "cwd" | "homeDir"> = {},
): Promise<string> {
  const cwd = options.cwd ?? process.cwd();
  const homeDir = options.homeDir ?? homedir();

  if (options.configPath) {
    return resolvePath(options.configPath, cwd);
  }

  const localConfigPath = resolve(cwd, LOCAL_CONFIG_PATH);
  if (await pathExists(localConfigPath)) {
    return localConfigPath;
  }

  const globalConfigPath = resolve(homeDir, GLOBAL_CONFIG_PATH);
  if (await pathExists(globalConfigPath)) {
    return globalConfigPath;
  }

  return localConfigPath;
}

export async function loadClientConfig(
  options: LoadClientConfigOptions = {},
): Promise<ResolvedSiteplaneClientConfig> {
  const cwd = options.cwd ?? process.cwd();
  const env = options.env ?? process.env;
  const configPath = await resolveConfigPath(options);
  let fileConfig: Partial<SiteplaneClientConfig> = {};

  if (await pathExists(configPath)) {
    fileConfig = JSON.parse(await readFile(configPath, "utf8")) as Partial<SiteplaneClientConfig>;
  }

  return {
    baseUrl: normalizeBaseUrl(
      options.baseUrl ?? env.SITEPLANE_BASE_URL ?? fileConfig.baseUrl ?? "http://localhost:4000",
    ),
    configPath,
    token: options.token ?? env.SITEPLANE_TOKEN ?? fileConfig.token,
  };
}

export async function saveClientConfig(
  config: SiteplaneClientConfig,
  options: Pick<LoadClientConfigOptions, "configPath" | "cwd" | "homeDir"> = {},
): Promise<ResolvedSiteplaneClientConfig> {
  const cwd = options.cwd ?? process.cwd();
  const configPath = await resolveConfigPath({
    configPath: options.configPath,
    cwd,
    homeDir: options.homeDir,
  });
  const nextConfig: SiteplaneClientConfig = {
    baseUrl: normalizeBaseUrl(config.baseUrl),
    ...(config.token ? { token: config.token } : {}),
  };

  await mkdir(dirname(configPath), { recursive: true });
  await writeFile(configPath, `${JSON.stringify(nextConfig, null, 2)}\n`, "utf8");

  return {
    ...nextConfig,
    configPath,
  };
}
