export interface Site {
  id: string;
  name: string;
  slug: string;
}

export function createSite(input: Site): Site {
  return input;
}
