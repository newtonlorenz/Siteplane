import { type ValidationIssue, issue } from "../contracts/validation-issue";

export const allowedThemeExtensions = {
  ".css": "stylesheet",
  ".gif": "asset",
  ".html": "template",
  ".jpg": "asset",
  ".jpeg": "asset",
  ".js": "asset",
  ".njk": "template",
  ".png": "asset",
  ".svg": "asset",
  ".webp": "asset",
} as const;

export type ThemeFileKind = (typeof allowedThemeExtensions)[keyof typeof allowedThemeExtensions];

export function detectThemeFileKind(path: string): ThemeFileKind | null {
  const entry = Object.entries(allowedThemeExtensions).find(([extension]) =>
    path.endsWith(extension),
  );
  return entry?.[1] ?? null;
}

export function validateThemeFilePath(path: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!path.trim()) {
    issues.push(issue("invalid_path", "path", "Theme paths are required."));
    return issues;
  }

  if (path.startsWith("/")) {
    issues.push(issue("invalid_path", "path", "Theme paths must be relative."));
  }

  if (path.includes("..")) {
    issues.push(issue("invalid_path", "path", "Theme paths must stay inside the site workspace."));
  }

  if (path.includes("\\")) {
    issues.push(issue("invalid_path", "path", "Theme paths must use forward slashes."));
  }

  if (!detectThemeFileKind(path)) {
    issues.push(
      issue(
        "unsupported_extension",
        "path",
        "Theme files must use an allowed template, stylesheet, or static asset extension.",
      ),
    );
  }

  return issues;
}
