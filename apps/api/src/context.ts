import { resolve } from "node:path";

import {
  AssetsRepository,
  BackupsRepository,
  CmsStateStore,
  DocsRepository,
  NavigationRepository,
  PagesRepository,
  PostsRepository,
  ReleasesRepository,
  SiteSettingsRepository,
  SitesRepository,
  ThemeFilesRepository,
  TokensRepository,
  UsersRepository,
} from "../../../packages/db/src";
import { LocalDiskStore } from "../../../packages/storage/src";

export interface ApiConfig {
  apiHost: string;
  apiPort: number;
  bootstrapAdminEmail: string;
  bootstrapAdminPassword: string;
  liveBaseUrl: string;
  previewBaseUrl: string;
  storageRoot: string;
}

export interface ApiContext {
  blobStore: LocalDiskStore;
  config: ApiConfig;
  repositories: {
    assets: AssetsRepository;
    backups: BackupsRepository;
    docs: DocsRepository;
    navigation: NavigationRepository;
    pages: PagesRepository;
    posts: PostsRepository;
    releases: ReleasesRepository;
    siteSettings: SiteSettingsRepository;
    sites: SitesRepository;
    themeFiles: ThemeFilesRepository;
    tokens: TokensRepository;
    users: UsersRepository;
  };
  stateStore: CmsStateStore;
}

export function resolveConfig(overrides: Partial<ApiConfig> = {}): ApiConfig {
  return {
    apiHost: overrides.apiHost ?? process.env.API_HOST ?? "0.0.0.0",
    apiPort: overrides.apiPort ?? Number(process.env.API_PORT ?? "4000"),
    bootstrapAdminEmail:
      overrides.bootstrapAdminEmail ?? process.env.BOOTSTRAP_ADMIN_EMAIL ?? "admin@example.com",
    bootstrapAdminPassword:
      overrides.bootstrapAdminPassword ?? process.env.BOOTSTRAP_ADMIN_PASSWORD ?? "change-me",
    liveBaseUrl: overrides.liveBaseUrl ?? process.env.LIVE_BASE_URL ?? "http://localhost:4000",
    previewBaseUrl:
      overrides.previewBaseUrl ?? process.env.PREVIEW_BASE_URL ?? "http://localhost:4000/preview",
    storageRoot: resolve(overrides.storageRoot ?? process.env.STORAGE_ROOT ?? "./storage"),
  };
}

export function createApiContext(overrides: Partial<ApiConfig> = {}): ApiContext {
  const config = resolveConfig(overrides);
  const blobStore = new LocalDiskStore(config.storageRoot);
  const stateStore = new CmsStateStore(blobStore);

  return {
    blobStore,
    config,
    repositories: {
      assets: new AssetsRepository(stateStore),
      backups: new BackupsRepository(stateStore),
      docs: new DocsRepository(stateStore),
      navigation: new NavigationRepository(stateStore),
      pages: new PagesRepository(stateStore),
      posts: new PostsRepository(stateStore),
      releases: new ReleasesRepository(stateStore),
      siteSettings: new SiteSettingsRepository(stateStore),
      sites: new SitesRepository(stateStore),
      themeFiles: new ThemeFilesRepository(stateStore),
      tokens: new TokensRepository(stateStore),
      users: new UsersRepository(stateStore),
    },
    stateStore,
  };
}
