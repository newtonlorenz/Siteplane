import { readFile } from "node:fs/promises";
import { basename } from "node:path";

import type { NavigationItem } from "../../domain/src/content/navigation/navigation-tree";
import type { ResultEnvelope } from "../../domain/src/contracts/result-envelope";
import type {
  AuthBootstrapResponse,
  BackupStatusRecord,
  DocRecord,
  DocUpsertInput,
  PageRecord,
  PageUpsertInput,
  PostRecord,
  PostUpsertInput,
  ReleaseStatusRecord,
  SiteInspect,
  SiteSettingsRecord,
  SiteSettingsWriteInput,
  ThemeFileRecord,
} from "./contracts";
import { SiteplaneApiError } from "./errors";

interface SiteplaneClientOptions {
  baseUrl: string;
  fetchImpl?: typeof fetch;
  token?: string;
}

function isResultEnvelope<Data>(value: unknown): value is ResultEnvelope<Data, string> {
  return Boolean(value && typeof value === "object" && "ok" in value);
}

export class SiteplaneClient {
  private readonly fetchImpl: typeof fetch;

  constructor(private readonly options: SiteplaneClientOptions) {
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  get baseUrl(): string {
    return this.options.baseUrl;
  }

  get token(): string | undefined {
    return this.options.token;
  }

  private async request<Data>(
    path: string,
    init: {
      auth?: boolean;
      body?: BodyInit | FormData | unknown;
      headers?: HeadersInit;
      method?: string;
    } = {},
  ): Promise<Data> {
    const headers = new Headers(init.headers);
    let body: BodyInit | undefined;

    if (init.auth !== false && this.options.token) {
      headers.set("authorization", `Bearer ${this.options.token}`);
    }

    if (init.body instanceof FormData || typeof init.body === "string") {
      body = init.body;
    } else if (init.body instanceof Blob) {
      body = init.body;
    } else if (init.body) {
      headers.set("content-type", "application/json");
      body = JSON.stringify(init.body);
    }

    const response = await this.fetchImpl(`${this.options.baseUrl}${path}`, {
      body,
      headers,
      method: init.method ?? "GET",
    });
    const contentType = response.headers.get("content-type") ?? "";
    const payload = contentType.includes("application/json")
      ? ((await response.json()) as unknown)
      : ((await response.text()) as unknown);

    if (!response.ok) {
      if (isResultEnvelope<never>(payload) && !payload.ok) {
        throw new SiteplaneApiError(
          response.status,
          payload.error.code,
          payload.error.message,
          payload.error.details,
        );
      }

      throw new SiteplaneApiError(response.status, "http_error", response.statusText, payload);
    }

    if (isResultEnvelope<Data>(payload)) {
      if (!payload.ok) {
        throw new SiteplaneApiError(
          response.status,
          payload.error.code,
          payload.error.message,
          payload.error.details,
        );
      }

      return payload.data;
    }

    return payload as Data;
  }

  async bootstrap(email: string, password: string): Promise<AuthBootstrapResponse> {
    return this.request<AuthBootstrapResponse>("/api/auth/bootstrap", {
      auth: false,
      body: {
        email,
        password,
      },
      method: "POST",
    });
  }

  async inspectSite(): Promise<SiteInspect> {
    return this.request<SiteInspect>("/api/site");
  }

  async listPages(): Promise<PageRecord[]> {
    return this.request<PageRecord[]>("/api/pages");
  }

  async upsertPage(input: PageUpsertInput): Promise<PageRecord> {
    return this.request<PageRecord>(`/api/pages/${input.id}`, {
      body: input,
      method: "PUT",
    });
  }

  async listPosts(): Promise<PostRecord[]> {
    return this.request<PostRecord[]>("/api/posts");
  }

  async upsertPost(input: PostUpsertInput): Promise<PostRecord> {
    return this.request<PostRecord>(`/api/posts/${input.id}`, {
      body: input,
      method: "PUT",
    });
  }

  async listDocs(): Promise<DocRecord[]> {
    return this.request<DocRecord[]>("/api/docs");
  }

  async upsertDoc(input: DocUpsertInput): Promise<DocRecord> {
    return this.request<DocRecord>(`/api/docs/${input.id}`, {
      body: input,
      method: "PUT",
    });
  }

  async getNavigation() {
    return this.request("/api/navigation");
  }

  async applyNavigation(items: NavigationItem[]) {
    return this.request("/api/navigation", {
      body: { items },
      method: "PUT",
    });
  }

  async getSiteSettings(): Promise<SiteSettingsRecord> {
    return this.request<SiteSettingsRecord>("/api/site-settings");
  }

  async putSiteSettings(input: SiteSettingsWriteInput): Promise<SiteSettingsRecord> {
    return this.request<SiteSettingsRecord>("/api/site-settings", {
      body: input,
      method: "PUT",
    });
  }

  async listThemeFiles(): Promise<ThemeFileRecord[]> {
    return this.request<ThemeFileRecord[]>("/api/theme-files");
  }

  async getThemeFile(path: string): Promise<ThemeFileRecord> {
    return this.request<ThemeFileRecord>(`/api/theme-files/file?path=${encodeURIComponent(path)}`);
  }

  async putThemeFile(path: string, content: string): Promise<ThemeFileRecord> {
    return this.request<ThemeFileRecord>("/api/theme-files/file", {
      body: { content, path },
      method: "PUT",
    });
  }

  async listAssets() {
    return this.request("/api/assets");
  }

  async uploadAsset(filePath: string, contentType?: string) {
    const fileBuffer = await readFile(filePath);
    const formData = new FormData();
    formData.append(
      "file",
      new Blob([fileBuffer], { type: contentType ?? "application/octet-stream" }),
      basename(filePath),
    );

    return this.request("/api/assets/upload", {
      body: formData,
      method: "POST",
    });
  }

  async listPreviews(): Promise<ReleaseStatusRecord[]> {
    return this.request<ReleaseStatusRecord[]>("/api/previews");
  }

  async createPreview(): Promise<ReleaseStatusRecord> {
    return this.request<ReleaseStatusRecord>("/api/previews", {
      method: "POST",
    });
  }

  async listReleases(): Promise<ReleaseStatusRecord[]> {
    return this.request<ReleaseStatusRecord[]>("/api/releases");
  }

  async publishRelease(): Promise<ReleaseStatusRecord> {
    return this.request<ReleaseStatusRecord>("/api/releases/publish", {
      method: "POST",
    });
  }

  async rollbackRelease(releaseId: string): Promise<ReleaseStatusRecord> {
    return this.request<ReleaseStatusRecord>(`/api/releases/${releaseId}/rollback`, {
      method: "POST",
    });
  }

  async listBackups(): Promise<BackupStatusRecord[]> {
    return this.request<BackupStatusRecord[]>("/api/backups");
  }

  async createBackup(): Promise<BackupStatusRecord> {
    return this.request<BackupStatusRecord>("/api/backups", {
      method: "POST",
    });
  }

  async restoreBackup(backupId: string): Promise<BackupStatusRecord> {
    return this.request<BackupStatusRecord>(`/api/backups/${backupId}/restore`, {
      body: { confirm: true },
      method: "POST",
    });
  }
}
