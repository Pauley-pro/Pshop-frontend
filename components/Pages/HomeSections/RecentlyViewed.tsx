"use client";

import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "@/lib/router-compat";
import ProductCard from "@components/Route/ProductCard/ProductCard";
import ProductCardSkeleton from "@components/Skeletons/ProductCardSkeleton";
import { FiArrowRight } from "react-icons/fi";

import {
  getRecentlyViewedIds,
  RECENTLY_VIEWED_EVENT,
} from "@/lib/recentlyViewed";

const RecentlyViewed = () => {
  const navigate = useNavigate();
  const { allProducts = [], isLoading } = useSelector(
    (state: any) => state.products ?? {}
  );
  const [viewedIds, setViewedIds] = useState<string[]>([]);

  useEffect(() => {
    const syncViewedIds = () => setViewedIds(getRecentlyViewedIds());
    syncViewedIds();
    window.addEventListener(RECENTLY_VIEWED_EVENT, syncViewedIds);
    window.addEventListener("storage", syncViewedIds);

    return () => {
      window.removeEventListener(RECENTLY_VIEWED_EVENT, syncViewedIds);
      window.removeEventListener("storage", syncViewedIds);
    };
  }, []);

  const recentlyViewed = useMemo(() => {
    const productsById = new Map(
      (Array.isArray(allProducts) ? allProducts : []).map((product: any) => [
        product._id,
        product,
      ])
    );
    return viewedIds
      .map((id) => productsById.get(id))
      .filter((product: any) => product && !product.isEvent);
  }, [allProducts, viewedIds]);

  if (viewedIds.length === 0) return null;
  if (!isLoading && recentlyViewed.length === 0) return null;

  return (
    <section className="mx-auto mb-14 mt-14 w-full max-w-[1750px] px-4 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-orange-600 sm:text-sm">
            <span className="h-[2px] w-8 bg-orange-600" /> Your browsing history
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#0a2e5c] sm:text-4xl">
            Recently <span className="text-[#ff5a1f]">Viewed</span>
          </h2>
          <p className="mt-1 text-sm text-slate-500 sm:text-base">
            Pick up where you left off.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/products")}
          className="inline-flex shrink-0 items-center gap-1 self-start rounded-full px-3 py-2 text-sm font-bold text-blue-600 transition hover:bg-blue-50 hover:text-orange-600 sm:self-auto sm:px-4"
        >
          Browse Products <FiArrowRight size={17} />
        </button>
      </div>

      {isLoading ? (
        <div
          role="status"
          aria-live="polite"
          aria-busy="true"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
        >
          <span className="sr-only">Loading recently viewed products…</span>
          {Array.from({ length: Math.min(viewedIds.length, 4) }).map(
            (_, index) => (
              <ProductCardSkeleton key={index} featured />
            )
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {recentlyViewed.map((product: any) => (
            <ProductCard data={product} featured key={product._id} />
          ))}
        </div>
      )}
    </section>
  );
};

export default RecentlyViewed;