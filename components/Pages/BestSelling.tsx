"use client";

import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import ProductCard from "@components/Route/ProductCard/ProductCard";
import ProductCardSkeleton from "@components/Skeletons/ProductCardSkeleton";
import { getAllProducts } from "@/redux/actions/product";
import styles from "@/styles/styles";

const BestSelling = () => {
  const dispatch = useDispatch<any>();
  const [data, setData] = useState<any>([]);
  const { allProducts, isLoading } = useSelector((state: any) => state.products);

  useEffect(() => {
    dispatch(getAllProducts());
  }, [dispatch]);

  useEffect(() => {
    const allProductsData = allProducts ? [...allProducts] : [];
    const sortedData = allProductsData.sort(
      (a: any, b: any) => (Number(b.sold_out) || 0) - (Number(a.sold_out) || 0)
    );
    setData(sortedData);
  }, [allProducts]);

  return (
    <div className="py-12">
      <div className={`${styles.section} mb-12`}>
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-emerald-600 sm:text-sm">
              <span className="h-[2px] w-8 bg-emerald-600" /> Best sellers
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#0a2e5c] sm:text-4xl lg:text-5xl">
              Most Loved <span className="text-[#ff5a1f]">Products</span>
            </h2>
            <p className="mt-1 text-sm text-slate-500 sm:text-base">
              Popular products ranked by customer purchases.
            </p>
          </div>
        </div>

        {isLoading ? (
          <div
            role="status"
            aria-live="polite"
            aria-busy="true"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
          >
            <span className="sr-only">Loading best selling products…</span>
            {Array.from({ length: 8 }).map((_, index) => (
              <ProductCardSkeleton key={index} featured />
            ))}
          </div>
        ) : data.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {data.map((product: any) => (
              <ProductCard data={product} featured key={product._id} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-10 text-center text-sm text-slate-500">
            Best sellers will appear here when products are available.
          </div>
        )}
      </div>
    </div>
  );
};

export default BestSelling;
