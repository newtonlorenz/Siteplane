import type { ContentStatus } from "../content/content-status";
import { type ThemeFileKind, validateThemeFilePath } from "./theme-file-rules";

export interface ThemeFile {
  content: string;
  kind: ThemeFileKind;
  path: string;
  siteId: string;
  status: ContentStatus;
}

export function createThemeFileDraft(input: Omit<ThemeFile, "status">): ThemeFile {
  const issues = validateThemeFilePath(input.path);

  if (issues.length > 0) {
    throw new Error(`Invalid theme file: ${issues[0]?.message ?? "unknown validation error"}`);
  }

  return {
    ...input,
    status: "draft",
  };
}
