export const parseDealIdFromPath = (path) => {
  const match = path.match(/^\/deal\/([^/?#]+)/);
  return match ? match[1] : null;
};
