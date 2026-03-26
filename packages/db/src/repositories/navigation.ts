import { validateNavigationTree } from "../../../domain/src/content/navigation/navigation-tree";
import type { NavigationItem } from "../../../domain/src/content/navigation/navigation-tree";
import { type CmsStateStore, appendRevision, toVersionedItemView } from "../state";

export class NavigationRepository {
  constructor(private readonly store: CmsStateStore) {}

  async get() {
    return this.store.read((state) => toVersionedItemView(state.navigation));
  }

  async apply(items: NavigationItem[]) {
    const issues = validateNavigationTree(items);
    if (issues.length > 0) {
      throw new Error(issues[0]?.message ?? "Invalid navigation tree.");
    }

    return this.store.write((state) => appendRevision(state.navigation, items));
  }
}
