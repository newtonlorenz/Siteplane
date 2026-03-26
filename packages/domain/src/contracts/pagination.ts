export interface PageInfo {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  limit: number;
  offset: number;
  totalCount: number;
}

export interface PaginatedResult<Item> {
  items: Item[];
  pageInfo: PageInfo;
}
