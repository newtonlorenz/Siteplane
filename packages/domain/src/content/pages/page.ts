import { type ValidationIssue, issue } from "../../contracts/validation-issue";
import type { ContentStatus } from "../content-status";

export interface PageInput {
  id: string;
  parentId?: string | null;
  path: string;
  siteId?: string;
  slug: string;
  title: string;
}

export interface Page {
  id: string;
  parentId: string | null;
  path: string;
  siteId: string;
  slug: string;
  status: ContentStatus;
  title: string;
}

export function validatePageInput(input: PageInput): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!input.slug.trim()) {
    issues.push(issue("invalid_input", "slug", "Page slug is required."));
  }

  if (!input.title.trim()) {
    issues.push(issue("invalid_input", "title", "Page title is required."));
  }

  if (!input.path.startsWith("/")) {
    issues.push(issue("invalid_input", "path", "Page paths must start with '/'."));
  }

  if (input.path !== "/" && input.path.endsWith("/")) {
    issues.push(issue("invalid_input", "path", "Non-root page paths must not end with '/'."));
  }

  if (input.path.includes("//")) {
    issues.push(issue("invalid_input", "path", "Page paths must not contain empty segments."));
  }

  if (input.parentId && input.parentId === input.id) {
    issues.push(issue("invalid_input", "parentId", "A page cannot be its own parent."));
  }

  return issues;
}

export function createPageDraft(
  input: Required<Omit<PageInput, "parentId">> & Pick<PageInput, "parentId">,
): Page {
  const issues = validatePageInput(input);

  if (issues.length > 0) {
    throw new Error(`Invalid page draft: ${issues[0]?.message ?? "unknown validation error"}`);
  }

  return {
    id: input.id,
    parentId: input.parentId ?? null,
    path: input.path,
    siteId: input.siteId,
    slug: input.slug,
    status: "draft",
    title: input.title,
  };
}
