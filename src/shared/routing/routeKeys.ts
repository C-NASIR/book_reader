const FALLBACK_KEY = "item";

export function createRouteKey(value: string) {
  const normalized = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  return normalized || FALLBACK_KEY;
}

export function createUniqueRouteKey(
  value: string,
  usedRouteKeys: Set<string>,
) {
  const baseRouteKey = createRouteKey(value);
  let routeKey = baseRouteKey;
  let suffix = 2;

  while (usedRouteKeys.has(routeKey)) {
    routeKey = `${baseRouteKey}-${suffix}`;
    suffix += 1;
  }

  usedRouteKeys.add(routeKey);
  return routeKey;
}
