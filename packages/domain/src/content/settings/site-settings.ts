import { type ValidationIssue, issue } from "../../contracts/validation-issue";

export interface SiteSettings {
  canonicalUrl?: string | null;
  siteId: string;
  tagline?: string | null;
  title: string;
}

export interface SiteSettingsWriteInput {
  canonicalUrl?: string | null;
  tagline?: string | null;
  title: string;
}

const allowedSiteSettingsWriteKeys = ["canonicalUrl", "tagline", "title"] as const;

export function validateSiteSettingsWriteInput(input: Record<string, unknown>): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  for (const key of Object.keys(input)) {
    if (
      !allowedSiteSettingsWriteKeys.includes(key as (typeof allowedSiteSettingsWriteKeys)[number])
    ) {
      issues.push(issue("invalid_input", key, `Unknown site setting '${key}'.`));
    }
  }

  if (typeof input.title !== "string" || !input.title.trim()) {
    issues.push(issue("invalid_input", "title", "Site title is required."));
  }

  if (input.tagline !== undefined && input.tagline !== null && typeof input.tagline !== "string") {
    issues.push(issue("invalid_input", "tagline", "Site tagline must be a string or null."));
  }

  if (
    input.canonicalUrl !== undefined &&
    input.canonicalUrl !== null &&
    typeof input.canonicalUrl !== "string"
  ) {
    issues.push(issue("invalid_input", "canonicalUrl", "Canonical URL must be a string or null."));
  }

  return issues;
}

export function parseSiteSettingsWriteInput(
  input: Record<string, unknown>,
  siteId: string,
): SiteSettings {
  const issues = validateSiteSettingsWriteInput(input);

  if (issues.length > 0) {
    throw new Error(`Invalid site settings: ${issues[0]?.message ?? "unknown validation error"}`);
  }

  return createSiteSettings({
    canonicalUrl: parseNullableString(input.canonicalUrl),
    siteId,
    tagline: parseNullableString(input.tagline),
    title: input.title as string,
  });
}

export function createSiteSettings(input: SiteSettings): SiteSettings {
  return input;
}

function parseNullableString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}
