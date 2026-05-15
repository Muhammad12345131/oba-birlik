export const clampPercent = (value, target) => {
  if (!target) return 0;
  return Math.min(100, Math.max(0, (value / target) * 100));
};
