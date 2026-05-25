import ePub, { type NavItem } from "epubjs";
import type { SavedBook, TocEntry } from "../../shared/types/books";
import { createUniqueRouteKey } from "../../shared/routing/routeKeys";

export function flattenToc(
  items: NavItem[],
  level = 0,
  usedRouteKeys = new Set<string>(),
): TocEntry[] {
  return items.flatMap((item, index) => {
    const label = item.label || "Untitled section";
    const entry = {
      href: item.href,
      id: item.id || `${item.href}-${level}-${index}`,
      label,
      level,
      routeKey: createUniqueRouteKey(label, usedRouteKeys),
    };

    return [
      entry,
      ...flattenToc(item.subitems ?? [], level + 1, usedRouteKeys),
    ];
  });
}

export async function readBookDetails(book: SavedBook): Promise<SavedBook> {
  try {
    const epub = ePub(book.url);
    const [metadata, coverUrl] = await Promise.all([
      epub.loaded.metadata,
      epub.coverUrl().catch(() => undefined),
    ]);

    return {
      ...book,
      coverUrl: coverUrl ?? undefined,
      creator: metadata.creator,
      title: metadata.title,
    };
  } catch {
    return book;
  }
}
