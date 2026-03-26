import { type ValidationIssue, issue } from "../../contracts/validation-issue";

export interface NavigationItem {
  children?: NavigationItem[];
  id: string;
  label: string;
  pageId: string;
}

export function validateNavigationTree(items: NavigationItem[]): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const seenIds = new Set<string>();

  const walk = (nodes: NavigationItem[]) => {
    for (const node of nodes) {
      if (!node.label.trim()) {
        issues.push(issue("invalid_input", "label", "Navigation labels are required."));
      }

      if (!node.pageId.trim()) {
        issues.push(issue("invalid_input", "pageId", "Navigation items must reference a page."));
      }

      if (seenIds.has(node.id)) {
        issues.push(issue("invalid_input", "id", `Duplicate navigation id '${node.id}'.`));
      } else {
        seenIds.add(node.id);
      }

      if (node.children) {
        walk(node.children);
      }
    }
  };

  walk(items);

  return issues;
}
