import { createHash, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";

import type { Asset } from "../../domain/src/assets/asset";
import type { NavigationItem } from "../../domain/src/content/navigation/navigation-tree";
import type { PageInput } from "../../domain/src/content/pages/page";
import type { SiteSettings } from "../../domain/src/content/settings/site-settings";
import type { ThemeFileKind } from "../../domain/src/theme/theme-file-rules";
import type { BlobStore } from "../../storage/src/blob-store";

export type Timestamp = string;

export interface VersionedRevision<T> {
  createdAt: Timestamp;
  data: T;
  id: string;
}

export interface VersionedRecord<T> {
  createdAt: Timestamp;
  currentRevisionId: string;
  id: string;
  publishedRevisionId: string | null;
  revisions: VersionedRevision<T>[];
  siteId: string;
  updatedAt: Timestamp;
}

export interface PageRecordData extends PageInput {
  bodyHtml: string;
  seoDescription?: string | null;
  seoTitle?: string | null;
  summary?: string | null;
  template: "blog_index" | "docs_index" | "page";
}

export interface PostRecordData {
  bodyHtml: string;
  id: string;
  publishedAt?: string | null;
  seoDescription?: string | null;
  seoTitle?: string | null;
  siteId: string;
  slug: string;
  summary?: string | null;
  title: string;
}

export interface DocRecordData {
  bodyHtml: string;
  id: string;
  section?: string | null;
  seoDescription?: string | null;
  seoTitle?: string | null;
  siteId: string;
  slug: string;
  title: string;
}

export interface ThemeFileRecordData {
  content: string;
  kind: ThemeFileKind;
  path: string;
}

export interface AssetRecordData {
  contentType: string;
  fileName: string;
  publicPath: string;
  size: number;
  storageKey: string;
}

export interface SiteSettingsRecordData extends SiteSettings {}

export interface ReleasePublishedSnapshot {
  assets: Record<string, string>;
  docs: Record<string, string>;
  navigation: string;
  pages: Record<string, string>;
  posts: Record<string, string>;
  siteSettings: string;
  themeFiles: Record<string, string>;
}

export interface ReleaseRecord {
  artifactKey: string | null;
  createdAt: Timestamp;
  errorMessage: string | null;
  id: string;
  kind: "live" | "preview";
  previewUrl: string | null;
  siteId: string;
  source: "publish" | "preview" | "rollback";
  status: "failed" | "live" | "pending" | "ready" | "rolled_back";
  updatedAt: Timestamp;
}

export interface StoredReleaseRecord extends ReleaseRecord {
  publishedSnapshot?: ReleasePublishedSnapshot | null;
}

export interface BackupRecord {
  createdAt: Timestamp;
  errorMessage: string | null;
  id: string;
  siteId: string;
  status: "failed" | "pending" | "ready" | "restored" | "restoring";
  storageKey: string | null;
  updatedAt: Timestamp;
}

export interface UserRecord {
  createdAt: Timestamp;
  email: string;
  id: string;
  passwordHash: string;
}

export interface TokenRecord {
  createdAt: Timestamp;
  id: string;
  lastUsedAt: Timestamp | null;
  label: string;
  tokenHash: string;
  userId: string;
}

export interface SessionRecord {
  createdAt: Timestamp;
  expiresAt: Timestamp;
  id: string;
  userId: string;
}

export interface SiteRecord {
  createdAt: Timestamp;
  id: string;
  name: string;
  slug: string;
}

export interface CmsState {
  assets: Record<string, VersionedRecord<AssetRecordData>>;
  backups: Record<string, BackupRecord>;
  docs: Record<string, VersionedRecord<DocRecordData>>;
  liveReleaseId: string | null;
  navigation: VersionedRecord<NavigationItem[]>;
  pages: Record<string, VersionedRecord<PageRecordData>>;
  posts: Record<string, VersionedRecord<PostRecordData>>;
  releases: Record<string, StoredReleaseRecord>;
  sessions: Record<string, SessionRecord>;
  site: SiteRecord;
  siteSettings: VersionedRecord<SiteSettingsRecordData>;
  themeFiles: Record<string, VersionedRecord<ThemeFileRecordData>>;
  tokens: Record<string, TokenRecord>;
  users: Record<string, UserRecord>;
  version: 1;
}

export interface ItemView<T> {
  createdAt: Timestamp;
  currentRevisionId: string;
  data: T;
  id: string;
  publishedRevisionId: string | null;
  revisions: VersionedRevision<T>[];
  siteId: string;
  status: "draft" | "published";
  updatedAt: Timestamp;
}

function now(): Timestamp {
  return new Date().toISOString();
}

function createVersionedRecord<T>(siteId: string, id: string, data: T): VersionedRecord<T> {
  const createdAt = now();
  const revisionId = randomUUID();

  return {
    createdAt,
    currentRevisionId: revisionId,
    id,
    publishedRevisionId: null,
    revisions: [
      {
        createdAt,
        data,
        id: revisionId,
      },
    ],
    siteId,
    updatedAt: createdAt,
  };
}

function latestData<T>(record: VersionedRecord<T>): T {
  const revision = record.revisions.find((entry) => entry.id === record.currentRevisionId);
  if (!revision) {
    throw new Error(
      `Missing current revision '${record.currentRevisionId}' for record '${record.id}'.`,
    );
  }
  return revision.data;
}

function toItemView<T>(record: VersionedRecord<T>): ItemView<T> {
  return {
    createdAt: record.createdAt,
    currentRevisionId: record.currentRevisionId,
    data: latestData(record),
    id: record.id,
    publishedRevisionId: record.publishedRevisionId,
    revisions: record.revisions,
    siteId: record.siteId,
    status: record.currentRevisionId === record.publishedRevisionId ? "published" : "draft",
    updatedAt: record.updatedAt,
  };
}

export function toVersionedItemView<T>(record: VersionedRecord<T>): ItemView<T> {
  return toItemView(record);
}

export function toReleaseView(record: StoredReleaseRecord): ReleaseRecord {
  const { publishedSnapshot: _publishedSnapshot, ...view } = record;
  return view;
}

export function appendRevision<T>(record: VersionedRecord<T>, data: T): ItemView<T> {
  const revision = {
    createdAt: now(),
    data,
    id: randomUUID(),
  };

  record.currentRevisionId = revision.id;
  record.revisions.push(revision);
  record.updatedAt = revision.createdAt;

  return toItemView(record);
}

export function hashSecret(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function hashPassword(password: string): string {
  const salt = randomUUID();
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, hash: string): boolean {
  const [salt, derived] = hash.split(":");

  if (!salt || !derived) {
    return false;
  }

  const candidate = scryptSync(password, salt, 64);
  const stored = Buffer.from(derived, "hex");

  if (candidate.length !== stored.length) {
    return false;
  }

  return timingSafeEqual(candidate, stored);
}

export function issueTokenValue(): string {
  return `acms_${randomUUID().replaceAll("-", "")}`;
}

export function createInitialState(): CmsState {
  const siteId = "site_primary";
  const homePage = createVersionedRecord<PageRecordData>(siteId, "page_home", {
    bodyHtml:
      "<p>Welcome to Siteplane.</p><p>Run marketing sites, blogs, and docs through stable CLI/API workflows. Preview every change, then publish or roll back with confidence.</p>",
    id: "page_home",
    path: "/",
    siteId,
    slug: "home",
    template: "page",
    title: "Home",
  });
  const blogPage = createVersionedRecord<PageRecordData>(siteId, "page_blog", {
    bodyHtml: "<p>Latest updates from your team.</p>",
    id: "page_blog",
    path: "/blog",
    siteId,
    slug: "blog",
    template: "blog_index",
    title: "Blog",
  });
  const docsPage = createVersionedRecord<PageRecordData>(siteId, "page_docs", {
    bodyHtml: "<p>Guides and documentation.</p>",
    id: "page_docs",
    path: "/docs",
    siteId,
    slug: "docs",
    template: "docs_index",
    title: "Docs",
  });
  const post = createVersionedRecord<PostRecordData>(siteId, "post_hello_world", {
    bodyHtml: "<p>The system is ready for its first real post.</p>",
    id: "post_hello_world",
    publishedAt: null,
    siteId,
    slug: "hello-world",
    summary: "The first blog post.",
    title: "Hello World",
  });
  const doc = createVersionedRecord<DocRecordData>(siteId, "doc_getting_started", {
    bodyHtml: "<p>Use the CLI to inspect the site, edit content, preview, then publish.</p>",
    id: "doc_getting_started",
    section: "getting-started",
    siteId,
    slug: "getting-started",
    title: "Getting Started",
  });

  return {
    assets: {},
    backups: {},
    docs: {
      [doc.id]: doc,
    },
    liveReleaseId: null,
    navigation: createVersionedRecord(siteId, "navigation_primary", [
      {
        id: "nav_home",
        label: "Home",
        pageId: "page_home",
      },
      {
        id: "nav_blog",
        label: "Blog",
        pageId: "page_blog",
      },
      {
        id: "nav_docs",
        label: "Docs",
        pageId: "page_docs",
      },
    ]),
    pages: {
      [blogPage.id]: blogPage,
      [docsPage.id]: docsPage,
      [homePage.id]: homePage,
    },
    posts: {
      [post.id]: post,
    },
    releases: {},
    sessions: {},
    site: {
      createdAt: now(),
      id: siteId,
      name: "Primary Site",
      slug: "primary",
    },
    siteSettings: createVersionedRecord(siteId, "site_settings", {
      canonicalUrl: null,
      siteId,
      tagline: "The open-source website CMS built for agents.",
      title: "Siteplane",
    }),
    themeFiles: {
      "assets/styles/site.css": createVersionedRecord(siteId, "theme_assets_styles_site_css", {
        content:
          "body { font-family: ui-sans-serif, system-ui, sans-serif; margin: 0; color: #111827; background: #f8fafc; }\nheader, main, footer { max-width: 64rem; margin: 0 auto; padding: 1.5rem; }\nnav a { margin-right: 1rem; color: #0f766e; text-decoration: none; }\n.card { background: white; border-radius: 0.75rem; padding: 1rem; box-shadow: 0 1px 3px rgba(0,0,0,0.08); margin-bottom: 1rem; }\n.meta { color: #475569; }\n",
        kind: "stylesheet",
        path: "assets/styles/site.css",
      }),
      "layouts/base.njk": createVersionedRecord(siteId, "theme_layouts_base_njk", {
        content:
          '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>{{ meta.title }}</title>\n  {% if meta.description %}<meta name="description" content="{{ meta.description }}">{% endif %}\n  <link rel="stylesheet" href="/assets/styles/site.css">\n</head>\n<body>\n  <header>\n    <p class="meta">{{ site.settings.title }}{% if site.settings.tagline %} · {{ site.settings.tagline }}{% endif %}</p>\n    <nav>\n      {% for item in navigation %}\n      <a href="{{ item.href }}">{{ item.label }}</a>\n      {% endfor %}\n    </nav>\n  </header>\n  <main>\n    {% block content %}{% endblock %}\n  </main>\n  <footer>\n    <p class="meta">Built with Siteplane</p>\n  </footer>\n</body>\n</html>\n',
        kind: "template",
        path: "layouts/base.njk",
      }),
      "pages/blog_index.njk": createVersionedRecord(siteId, "theme_pages_blog_index_njk", {
        content:
          '{% extends "layouts/base.njk" %}\n{% block content %}\n<h1>{{ page.title }}</h1>\n<div class="card">{{ page.bodyHtml | safe }}</div>\n{% for post in collections.posts %}\n<article class="card">\n  <h2><a href="{{ post.href }}">{{ post.title }}</a></h2>\n  {% if post.summary %}<p class="meta">{{ post.summary }}</p>{% endif %}\n</article>\n{% endfor %}\n{% endblock %}\n',
        kind: "template",
        path: "pages/blog_index.njk",
      }),
      "pages/doc.njk": createVersionedRecord(siteId, "theme_pages_doc_njk", {
        content:
          '{% extends "layouts/base.njk" %}\n{% block content %}\n<article class="card">\n  <h1>{{ doc.title }}</h1>\n  {{ doc.bodyHtml | safe }}\n</article>\n{% endblock %}\n',
        kind: "template",
        path: "pages/doc.njk",
      }),
      "pages/docs_index.njk": createVersionedRecord(siteId, "theme_pages_docs_index_njk", {
        content:
          '{% extends "layouts/base.njk" %}\n{% block content %}\n<h1>{{ page.title }}</h1>\n<div class="card">{{ page.bodyHtml | safe }}</div>\n{% for doc in collections.docs %}\n<article class="card">\n  <h2><a href="{{ doc.href }}">{{ doc.title }}</a></h2>\n</article>\n{% endfor %}\n{% endblock %}\n',
        kind: "template",
        path: "pages/docs_index.njk",
      }),
      "pages/page.njk": createVersionedRecord(siteId, "theme_pages_page_njk", {
        content:
          '{% extends "layouts/base.njk" %}\n{% block content %}\n<article class="card">\n  <h1>{{ page.title }}</h1>\n  {{ page.bodyHtml | safe }}\n</article>\n{% endblock %}\n',
        kind: "template",
        path: "pages/page.njk",
      }),
      "pages/post.njk": createVersionedRecord(siteId, "theme_pages_post_njk", {
        content:
          '{% extends "layouts/base.njk" %}\n{% block content %}\n<article class="card">\n  <h1>{{ post.title }}</h1>\n  {% if post.summary %}<p class="meta">{{ post.summary }}</p>{% endif %}\n  {{ post.bodyHtml | safe }}\n</article>\n{% endblock %}\n',
        kind: "template",
        path: "pages/post.njk",
      }),
    },
    tokens: {},
    users: {},
    version: 1,
  };
}

export interface SiteSnapshot {
  assets: Array<ItemView<AssetRecordData>>;
  docs: Array<ItemView<DocRecordData>>;
  navigation: ItemView<NavigationItem[]>;
  pages: Array<ItemView<PageRecordData>>;
  posts: Array<ItemView<PostRecordData>>;
  site: SiteRecord;
  siteSettings: ItemView<SiteSettingsRecordData>;
  themeFiles: Array<ItemView<ThemeFileRecordData>>;
}

export class CmsStateStore {
  private queue = Promise.resolve();

  constructor(
    private readonly blobStore: BlobStore,
    private readonly stateKey = "state.json",
  ) {}

  async ensureInitialized(): Promise<void> {
    if (!(await this.blobStore.exists(this.stateKey))) {
      await this.blobStore.writeJson(this.stateKey, createInitialState());
    }
  }

  async read<T>(reader: (state: CmsState) => T): Promise<T> {
    await this.ensureInitialized();
    const state = await this.blobStore.readJson<CmsState>(this.stateKey);
    return reader(state);
  }

  async write<T>(writer: (state: CmsState) => T): Promise<T> {
    await this.ensureInitialized();
    let result!: T;

    this.queue = this.queue.then(async () => {
      const state = await this.blobStore.readJson<CmsState>(this.stateKey);
      result = writer(state);
      await this.blobStore.writeJson(this.stateKey, state);
    });

    await this.queue;
    return result;
  }

  async replaceState(nextState: CmsState): Promise<void> {
    await this.blobStore.writeJson(this.stateKey, nextState);
  }

  async exportSnapshot(): Promise<SiteSnapshot> {
    return this.read((state) => ({
      assets: Object.values(state.assets).map(toItemView),
      docs: Object.values(state.docs).map(toItemView),
      navigation: toItemView(state.navigation),
      pages: Object.values(state.pages).map(toItemView),
      posts: Object.values(state.posts).map(toItemView),
      site: state.site,
      siteSettings: toItemView(state.siteSettings),
      themeFiles: Object.values(state.themeFiles).map(toItemView),
    }));
  }
}

export function makeAssetPublicPath(asset: Pick<Asset, "fileName" | "id">): string {
  return `/uploads/${asset.id}-${asset.fileName.replaceAll(/[^a-zA-Z0-9.\-_]/g, "_")}`;
}

export function createAssetRevisionData(input: {
  contentType: string;
  fileName: string;
  id: string;
  size: number;
  storageKey: string;
}): AssetRecordData {
  return {
    contentType: input.contentType,
    fileName: input.fileName,
    publicPath: makeAssetPublicPath({
      fileName: input.fileName,
      id: input.id,
    }),
    size: input.size,
    storageKey: input.storageKey,
  };
}

export function createReleaseRecord(
  siteId: string,
  input: Pick<ReleaseRecord, "kind" | "source">,
): StoredReleaseRecord {
  const createdAt = now();
  return {
    artifactKey: null,
    createdAt,
    errorMessage: null,
    id: randomUUID(),
    kind: input.kind,
    previewUrl: null,
    publishedSnapshot: null,
    siteId,
    source: input.source,
    status: "pending",
    updatedAt: createdAt,
  };
}

export function createBackupRecord(siteId: string): BackupRecord {
  const createdAt = now();
  return {
    createdAt,
    errorMessage: null,
    id: randomUUID(),
    siteId,
    status: "pending",
    storageKey: null,
    updatedAt: createdAt,
  };
}

export function createSession(userId: string): SessionRecord {
  const createdAt = now();
  return {
    createdAt,
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
    id: randomUUID(),
    userId,
  };
}

export function createUser(email: string, password: string): UserRecord {
  return {
    createdAt: now(),
    email,
    id: randomUUID(),
    passwordHash: hashPassword(password),
  };
}

export function createTokenRecord(userId: string, label: string, tokenValue: string): TokenRecord {
  return {
    createdAt: now(),
    id: randomUUID(),
    lastUsedAt: null,
    label,
    tokenHash: hashSecret(tokenValue),
    userId,
  };
}

export function updateVersionedRecord<T>(
  state: Record<string, VersionedRecord<T>>,
  siteId: string,
  id: string,
  data: T,
): ItemView<T> {
  const existing = state[id];
  if (!existing) {
    const created = createVersionedRecord(siteId, id, data);
    state[id] = created;
    return toItemView(created);
  }

  return appendRevision(existing, data);
}

export function restoreVersionedRecord<T>(
  state: Record<string, VersionedRecord<T>>,
  id: string,
  revisionId: string,
): ItemView<T> {
  const record = state[id];
  if (!record) {
    throw new Error(`Record '${id}' does not exist.`);
  }

  const revision = record.revisions.find((entry) => entry.id === revisionId);
  if (!revision) {
    throw new Error(`Revision '${revisionId}' does not exist on '${id}'.`);
  }

  return appendRevision(record, revision.data);
}

export function markCurrentRevisionsPublished<T>(record: VersionedRecord<T>): void {
  record.publishedRevisionId = record.currentRevisionId;
}

export function touchRelease(
  record: StoredReleaseRecord,
  updates: Partial<StoredReleaseRecord>,
): StoredReleaseRecord {
  Object.assign(record, updates, { updatedAt: now() });
  return record;
}

function captureVersionedRecordSnapshot<T>(
  records: Record<string, VersionedRecord<T>>,
): Record<string, string> {
  return Object.fromEntries(
    Object.values(records).map((record) => [record.id, record.currentRevisionId]),
  );
}

function restorePublishedRevisions<T>(
  records: Record<string, VersionedRecord<T>>,
  snapshot: Record<string, string>,
): void {
  for (const record of Object.values(records)) {
    record.publishedRevisionId = snapshot[record.id] ?? null;
  }
}

export function capturePublishedSnapshot(state: CmsState): ReleasePublishedSnapshot {
  return {
    assets: captureVersionedRecordSnapshot(state.assets),
    docs: captureVersionedRecordSnapshot(state.docs),
    navigation: state.navigation.currentRevisionId,
    pages: captureVersionedRecordSnapshot(state.pages),
    posts: captureVersionedRecordSnapshot(state.posts),
    siteSettings: state.siteSettings.currentRevisionId,
    themeFiles: captureVersionedRecordSnapshot(state.themeFiles),
  };
}

export function restorePublishedSnapshot(
  state: CmsState,
  snapshot: ReleasePublishedSnapshot,
): void {
  restorePublishedRevisions(state.assets, snapshot.assets);
  restorePublishedRevisions(state.docs, snapshot.docs);
  restorePublishedRevisions(state.pages, snapshot.pages);
  restorePublishedRevisions(state.posts, snapshot.posts);
  restorePublishedRevisions(state.themeFiles, snapshot.themeFiles);
  state.navigation.publishedRevisionId = snapshot.navigation;
  state.siteSettings.publishedRevisionId = snapshot.siteSettings;
}

export function retireLiveReleases(state: CmsState, nextLiveReleaseId: string): void {
  for (const release of Object.values(state.releases)) {
    if (release.id !== nextLiveReleaseId && release.status === "live") {
      touchRelease(release, { status: "rolled_back" });
    }
  }
}

export function touchBackup(record: BackupRecord, updates: Partial<BackupRecord>): BackupRecord {
  Object.assign(record, updates, { updatedAt: now() });
  return record;
}

export function markTokenUsed(record: TokenRecord): void {
  record.lastUsedAt = now();
}

export function listSorted<T extends { createdAt: string }>(items: T[]): T[] {
  return [...items].sort((left, right) => left.createdAt.localeCompare(right.createdAt));
}

export function buildSiteInspect(state: CmsState) {
  return {
    counts: {
      assets: Object.keys(state.assets).length,
      docs: Object.keys(state.docs).length,
      pages: Object.keys(state.pages).length,
      posts: Object.keys(state.posts).length,
      themeFiles: Object.keys(state.themeFiles).length,
    },
    liveReleaseId: state.liveReleaseId,
    site: state.site,
  };
}
