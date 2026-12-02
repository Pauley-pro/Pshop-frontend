"use client";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "@/lib/router-compat";
import ProductCard from "@components/Route/ProductCard/ProductCard";
import ProductCardSkeleton from "@components/Skeletons/ProductCardSkeleton";
import { FiArrowRight } from "react-icons/fi";
import { getTrendingProducts } from "@/redux/actions/product";

const TopSeller = () => {
  const dispatch = useDispatch<any>();
  const navigate = useNavigate();
  const {
    trendingProducts = [],
    trendingProductsLoaded = false,
    trendingProductsLoading = false,
  } = useSelector((state: any) => state.products ?? {});
  const trendingLoading = !trendingProductsLoaded || Boolean(trendingProductsLoading);

  useEffect(() => {
    if (!trendingProductsLoaded) dispatch(getTrendingProducts());
  }, [dispatch, trendingProductsLoaded]);

  return (
    <section className="mx-auto mb-14 mt-14 w-full max-w-[1750px] px-4 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-orange-600 sm:text-sm">
            <span className="h-[2px] w-8 bg-orange-600" /> Top sellers
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#0a2e5c] sm:text-4xl lg:text-5xl">
            Trending <span className="text-[#ff5a1f]">Products</span>
          </h2>
          <p className="mt-1 text-sm text-slate-500 sm:text-base">
            Popular products ranked by sales and customer ratings.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/products")}
          className="inline-flex shrink-0 items-center gap-1 self-start rounded-full px-3 py-2 text-sm font-bold text-blue-600 transition hover:bg-blue-50 hover:text-orange-600 sm:self-auto sm:px-4"
        >
          View All <FiArrowRight size={17} />
        </button>
      </div>

      {trendingProducts.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {trendingProducts.map((product: any) => (
            <ProductCard data={product} featured key={product._id} />
          ))}
        </div>
      ) : trendingLoading ? (
        <div
          role="status"
          aria-live="polite"
          aria-busy="true"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
        >
          <span className="sr-only">Loading trending products…</span>
          {Array.from({ length: 4 }).map((_, index) => (
            <ProductCardSkeleton key={index} featured />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-10 text-center text-sm text-slate-500">
          Trending products will appear here when products are available.
        </div>
      )}
    </section>
  );
};

export default TopSeller;
