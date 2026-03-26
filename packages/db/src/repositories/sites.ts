import { type CmsStateStore, buildSiteInspect } from "../state";

export class SitesRepository {
  constructor(private readonly store: CmsStateStore) {}

  async inspect() {
    return this.store.read((state) => buildSiteInspect(state));
  }
}
