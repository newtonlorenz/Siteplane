import type {
  AssetRecordData,
  BackupRecord,
  DocRecordData,
  ItemView,
  PageRecordData,
  PostRecordData,
  ReleaseRecord,
  SiteSettingsRecordData,
  ThemeFileRecordData,
} from "../../db/src/state";
import type { NavigationItem } from "../../domain/src/content/navigation/navigation-tree";
import type { SiteSettingsWriteInput as SiteSettingsWritePayload } from "../../domain/src/content/settings/site-settings";
import type { ResultEnvelope } from "../../domain/src/contracts/result-envelope";
import type { Site } from "../../domain/src/site/site";

export type SiteplaneResultEnvelope<Data> = ResultEnvelope<Data>;
export type AssetRecord = ItemView<AssetRecordData>;
export type BackupStatusRecord = BackupRecord;
export type DocRecord = ItemView<DocRecordData>;
export type NavigationRecord = ItemView<NavigationItem[]>;
export type PageRecord = ItemView<PageRecordData>;
export type PostRecord = ItemView<PostRecordData>;
export type ReleaseStatusRecord = ReleaseRecord;
export type SiteSettingsRecord = ItemView<SiteSettingsRecordData>;
export type ThemeFileRecord = ItemView<ThemeFileRecordData>;

export interface AuthBootstrapResponse {
  token: string;
  user: {
    email: string;
    id: string;
  };
}

export interface SiteInspect {
  counts: {
    assets: number;
    docs: number;
    pages: number;
    posts: number;
    themeFiles: number;
  };
  liveReleaseId: string | null;
  site: Site;
}

export type PageUpsertInput = PageRecordData;
export type PostUpsertInput = PostRecordData;
export type DocUpsertInput = DocRecordData;
export type NavigationApplyInput = NavigationItem[];
export type ThemeFileWriteInput = Pick<ThemeFileRecordData, "content" | "path">;
export type SiteSettingsWriteInput = SiteSettingsWritePayload;
