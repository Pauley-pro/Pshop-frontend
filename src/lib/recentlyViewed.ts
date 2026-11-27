const RECENTLY_VIEWED_KEY = "pshop:recently-viewed";
export const RECENTLY_VIEWED_EVENT = "pshop:recently-viewed-updated";
const MAX_RECENT_PRODUCTS = 10;

export const getRecentlyViewedIds = (): string[] => {
  if (typeof window === "undefined") return [];

  try {
    const stored = window.localStorage.getItem(RECENTLY_VIEWED_KEY);
    const ids = stored ? JSON.parse(stored) : [];
    return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
};

export const recordRecentlyViewed = (productId: string) => {
  if (typeof window === "undefined" || !productId) return;

  try {
    const updatedIds = [
      productId,
      ...getRecentlyViewedIds().filter((id) => id !== productId),
    ].slice(0, MAX_RECENT_PRODUCTS);
    window.localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updatedIds));
    window.dispatchEvent(new Event(RECENTLY_VIEWED_EVENT));
  } catch {
    // Browsing history is optional when storage is unavailable.
  }
};
