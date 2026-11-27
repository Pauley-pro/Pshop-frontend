"use client";

import { useSelector } from "react-redux";

/**
 * Shop categories come from the server only
 * (managed in the admin dashboard at /admin-categories).
 * Returns [] while loading or if the API is unreachable.
 */
export function useCategoryOptions(): any[] {
  const { categories } = useSelector((state: any) => state.categories ?? {});
  if (Array.isArray(categories)) {
    return categories;
  }
  return [];
}
