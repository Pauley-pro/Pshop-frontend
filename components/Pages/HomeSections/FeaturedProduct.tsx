"use client";

import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "@/lib/router-compat";
import { useCategoryOptions } from "@/lib/useCategoryOptions";
import ProductCard from "@components/Route/ProductCard/ProductCard";
import ProductCardSkeleton from "@components/Skeletons/ProductCardSkeleton";
import { FiArrowRight } from "react-icons/fi";

const FeaturedProduct = () => {
  const { allProducts = [], isLoading } = useSelector(
    (state: any) => state.products
  );
  const navigate = useNavigate();
  const categoryOptions = useCategoryOptions();
  const [activeCategory, setActiveCategory] = useState("All");
  const categoryTabs = categoryOptions.slice(0, 6);
  const featuredProducts = useMemo(() => {
    const products = Array.isArray(allProducts) ? allProducts : [];
    const filtered = activeCategory === "All"
      ? products
      : products.filter((product: any) => product.category === activeCategory);
    return filtered.slice(0, 8);
  }, [activeCategory, allProducts]);

  return (
    <section
      aria-labelledby="featured-products-heading"
      className="mx-auto mb-12 w-full max-w-[1750px] px-4 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div className="shrink-0">
          <p className="mb-2 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-orange-600 sm:text-sm">
            <span className="h-[2px] w-8 bg-orange-600" /> Our Products
          </p>
          <h2
            id="featured-products-heading"
            className="text-3xl font-extrabold tracking-tight text-[#0a2e5c] sm:text-4xl lg:text-5xl"
          >
            Featured <span className="text-[#ff5a1f]">Products</span>
          </h2>
          <p className="mt-1 text-sm text-slate-500 sm:text-base">
            Discover our most popular products, handpicked just for you.
          </p>
        </div>

        <div className="flex min-w-0 items-center gap-2 xl:justify-end">
          <div role="tablist" aria-label="Filter featured products by category" className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === "All"}
              onClick={() => setActiveCategory("All")}
              className={`shrink-0 rounded-xl border px-4 py-2 text-sm font-semibold transition ${activeCategory === "All" ? "border-orange-500 bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-sm" : "border-slate-200 bg-white/70 text-[#0a2e5c] hover:border-orange-300 hover:bg-orange-50"}`}
            >All</button>
            {categoryTabs.map((category: any) => (
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === category.title}
                key={category._id}
                onClick={() => setActiveCategory(category.title)}
                className={`max-w-[150px] shrink-0 truncate rounded-xl border px-4 py-2 text-sm font-semibold transition ${activeCategory === category.title ? "border-orange-500 bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-sm" : "border-slate-200 bg-white/70 text-[#0a2e5c] hover:border-orange-300 hover:bg-orange-50"}`}
              >{category.title}</button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => navigate("/products")}
            className="inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-2 text-sm font-bold text-blue-600 transition hover:bg-blue-50 hover:text-orange-600 sm:px-4"
          >
            View All <FiArrowRight size={17} />
          </button>
        </div>
      </div>

      {featuredProducts.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {featuredProducts.map((product: any) => (
            <ProductCard data={product} featured key={product._id} />
          ))}
        </div>
      ) : isLoading ? (
        <div
          role="status"
          aria-live="polite"
          aria-busy="true"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
        >
          <span className="sr-only">Loading featured products…</span>
          {Array.from({ length: 8 }).map((_, index) => (
            <ProductCardSkeleton key={index} featured />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-12 text-center">
          <h3 className="font-bold text-[#0a2e5c]">No products in this category yet</h3>
          <p className="mt-2 text-sm text-slate-500">
            Please check back soon for new products.
          </p>
        </div>
      )}
    </section>
  );
};


export default FeaturedProduct;
