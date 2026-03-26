import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";

import nunjucks from "nunjucks";

import type {
  AssetRecordData,
  DocRecordData,
  ItemView,
  PageRecordData,
  PostRecordData,
  SiteSnapshot,
} from "../../../db/src/state";
import type { BlobStore } from "../../../storage/src/blob-store";
import { supportedTemplatePaths } from "./config";

interface RenderCollectionPost extends PostRecordData {
  href: string;
}

interface RenderCollectionDoc extends DocRecordData {
  href: string;
}

function pathToOutputKey(artifactKey: string, href: string): string {
  const normalized =
    href === "/" ? "index.html" : `${href.replace(/^\/+/, "").replace(/\/+$/, "")}/index.html`;
  return `${artifactKey}/${normalized}`;
}

function buildNavigation(snapshot: SiteSnapshot) {
  const pageHrefMap = new Map(snapshot.pages.map((page) => [page.id, page.data.path]));
  interface RenderNavigationItem {
    children?: RenderNavigationItem[];
    href: string;
    label: string;
  }
  const walk = (items: typeof snapshot.navigation.data): RenderNavigationItem[] =>
    items.map((item) => ({
      children: item.children ? walk(item.children) : undefined,
      href: pageHrefMap.get(item.pageId) ?? "#",
      label: item.label,
    }));

  return walk(snapshot.navigation.data);
}

async function writeRenderedFile(blobStore: BlobStore, key: string, value: string): Promise<void> {
  await blobStore.writeText(key, value);
}

async function copyManagedAssets(
  blobStore: BlobStore,
  assets: Array<ItemView<AssetRecordData>>,
  artifactKey: string,
): Promise<void> {
  for (const asset of assets) {
    const buffer = await blobStore.readBuffer(asset.data.storageKey);
    await blobStore.writeBuffer(
      `${artifactKey}/${asset.data.publicPath.replace(/^\/+/, "")}`,
      buffer,
    );
  }
}

async function copyThemeAssets(
  blobStore: BlobStore,
  snapshot: SiteSnapshot,
  artifactKey: string,
): Promise<void> {
  for (const themeFile of snapshot.themeFiles) {
    if (themeFile.data.kind === "template") {
      continue;
    }
    await blobStore.writeText(`${artifactKey}/${themeFile.data.path}`, themeFile.data.content);
  }
}

function renderMeta(title: string, description?: string | null) {
  return {
    description: description ?? undefined,
    title,
  };
}

function sortByCreatedAt<T extends { createdAt: string }>(items: T[]): T[] {
  return [...items].sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

export async function buildSite(
  blobStore: BlobStore,
  snapshot: SiteSnapshot,
  workspaceKey: string,
  artifactKey: string,
): Promise<string> {
  const themeRoot = blobStore.pathFor(`${workspaceKey}/theme`);
  const env = new nunjucks.Environment(new nunjucks.FileSystemLoader(themeRoot), {
    autoescape: false,
    noCache: true,
  });

  const navigation = buildNavigation(snapshot);
  const posts: RenderCollectionPost[] = sortByCreatedAt(snapshot.posts).map((post) => ({
    ...post.data,
    href: `/blog/${post.data.slug}/`,
  }));
  const docs: RenderCollectionDoc[] = sortByCreatedAt(snapshot.docs).map((doc) => ({
    ...doc.data,
    href: `/docs/${doc.data.slug}/`,
  }));

  await blobStore.remove(artifactKey);
  await mkdir(dirname(blobStore.pathFor(`${artifactKey}/index.html`)), { recursive: true });
  await copyThemeAssets(blobStore, snapshot, artifactKey);
  await copyManagedAssets(blobStore, snapshot.assets, artifactKey);

  for (const page of snapshot.pages) {
    const templatePath =
      page.data.template === "blog_index"
        ? supportedTemplatePaths.blogIndex
        : page.data.template === "docs_index"
          ? supportedTemplatePaths.docsIndex
          : supportedTemplatePaths.page;

    const html = env.render(templatePath, {
      collections: {
        docs,
        posts,
      },
      meta: renderMeta(page.data.seoTitle ?? page.data.title, page.data.seoDescription),
      navigation,
      page: page.data,
      site: {
        ...snapshot.site,
        settings: snapshot.siteSettings.data,
      },
    });

    await writeRenderedFile(blobStore, pathToOutputKey(artifactKey, page.data.path), html);
  }

  for (const post of posts) {
    const html = env.render(supportedTemplatePaths.post, {
      meta: renderMeta(post.seoTitle ?? post.title, post.seoDescription),
      navigation,
      post,
      site: {
        ...snapshot.site,
        settings: snapshot.siteSettings.data,
      },
    });

    await writeRenderedFile(blobStore, pathToOutputKey(artifactKey, post.href), html);
  }

  for (const doc of docs) {
    const html = env.render(supportedTemplatePaths.doc, {
      doc,
      meta: renderMeta(doc.seoTitle ?? doc.title, doc.seoDescription),
      navigation,
      site: {
        ...snapshot.site,
        settings: snapshot.siteSettings.data,
      },
    });

    await writeRenderedFile(blobStore, pathToOutputKey(artifactKey, doc.href), html);
  }

  return artifactKey;
}
