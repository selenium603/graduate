export function voyageCatalogKey(ids) {
  return [...new Set(ids)].sort().join(",");
}

export function allOpenIslandsComplete(openIds, completedIds) {
  const completed = new Set(completedIds);
  return openIds.length > 0 && openIds.every(id => completed.has(id));
}

export function isVoyageHarbor(pathname, openSeaIds) {
  if (pathname === "/") return true;
  const match = pathname?.match(/^\/sea\/([^/]+)\/?$/u);
  return Boolean(match && openSeaIds.includes(match[1]));
}

export function shouldPromptVoyageEnding({ pathname, openSeaIds, openIds, completedIds, reflection }) {
  return isVoyageHarbor(pathname, openSeaIds) &&
    allOpenIslandsComplete(openIds, completedIds) && !reflection;
}
