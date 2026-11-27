"use client";

import { useMemo } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "@/lib/router-compat";
import { useCategoryOptions } from "@/lib/useCategoryOptions";
import ProductCard from "@components/Route/ProductCard/ProductCard";
import ProductCardSkeleton from "@components/Skeletons/ProductCardSkeleton";
import { FiArrowRight } from "react-icons/fi";

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryData = searchParams.get("category");
  const searchQuery = searchParams.get("search")?.trim() ?? "";
  const { allProducts = [], isLoading } = useSelector(
    (state: any) => state.products ?? {},
  );
  const categoryOptions = useCategoryOptions();
  const categoryTabs = categoryOptions.slice(0, 6);
  const visibleCategoryTabs =
    categoryData && !categoryTabs.some((category: any) => category.title === categoryData)
      ? [...categoryTabs, { title: categoryData }]
      : categoryTabs;

  const products = useMemo(() => {
    const normalizedSearch = searchQuery.toLowerCase();
    return (Array.isArray(allProducts) ? allProducts : []).filter(
      (product: any) => {
        const matchesCategory = !categoryData || product.category === categoryData;
        const matchesSearch =
          !normalizedSearch ||
          (product.name ?? "").toLowerCase().includes(normalizedSearch);
        return matchesCategory && matchesSearch;
      },
    );
  }, [allProducts, categoryData, searchQuery]);

  const setCategory = (category: string) => {
    const nextParams = new URLSearchParams(searchParams.toString());
    if (category === "All") nextParams.delete("category");
    else nextParams.set("category", category);
    setSearchParams(nextParams.toString());
  };

  const title = categoryData || (searchQuery ? `Results for “${searchQuery}”` : "All Products");

  return (
    <section
      aria-labelledby="products-heading"
      className="mx-auto mb-12 w-full max-w-[1750px] px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8"
    >
      <div className="mb-6 flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div className="shrink-0">
          <p className="mb-2 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-orange-600 sm:text-sm">
            <span className="h-[2px] w-8 bg-orange-600" /> Our Products
          </p>
          <h1
            id="products-heading"
            className="text-3xl font-extrabold tracking-tight text-[#0a2e5c] sm:text-4xl lg:text-5xl"
          >
            {categoryData || searchQuery ? (
              title
            ) : (
              <>
                All <span className="text-[#ff5a1f]">Products</span>
              </>
            )}
          </h1>
          <p className="mt-1 text-sm text-slate-500 sm:text-base">
            {searchQuery
              ? `Products matching “${searchQuery}”.`
              : "Explore our collection and find something you love."}
          </p>
        </div>

        <div className="flex min-w-0 items-center gap-2 xl:justify-end">
          <div
            role="tablist"
            aria-label="Filter products by category"
            className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!categoryData}
              onClick={() => setCategory("All")}
              className={`shrink-0 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                !categoryData
                  ? "border-orange-500 bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-sm"
                  : "border-slate-200 bg-white/70 text-[#0a2e5c] hover:border-orange-300 hover:bg-orange-50"
              }`}
            >
              All
            </button>
            {visibleCategoryTabs.map((category: any) => (
              <button
                type="button"
                role="tab"
                aria-selected={categoryData === category.title}
                key={category._id ?? category.title}
                onClick={() => setCategory(category.title)}
                className={`max-w-[150px] shrink-0 truncate rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                  categoryData === category.title
                    ? "border-orange-500 bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-sm"
                    : "border-slate-200 bg-white/70 text-[#0a2e5c] hover:border-orange-300 hover:bg-orange-50"
                }`}
              >
                {category.title}
              </button>
            ))}
          </div>
          {!isLoading && (
            <span className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-blue-600 sm:inline-flex">
              {products.length} products <FiArrowRight size={17} />
            </span>
          )}
        </div>
      </div>

      {isLoading ? (
        <div
          role="status"
          aria-live="polite"
          aria-busy="true"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
        >
          <span className="sr-only">Loading products…</span>
          {Array.from({ length: 8 }).map((_, index) => (
            <ProductCardSkeleton key={index} featured />
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {products.map((product: any) => (
            <ProductCard data={product} featured key={product._id} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-12 text-center">
          <h2 className="font-bold text-[#0a2e5c]">No products found</h2>
          <p className="mt-2 text-sm text-slate-500">
            Try another search or choose a different category.
          </p>
        </div>
      )}
    </section>
  );
};

export default Products;
