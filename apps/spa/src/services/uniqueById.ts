export const uniqueById = <T extends { id: number }>(items: T[]) =>
  [...new Map(items.map((item) => [item.id, item])).values()];
