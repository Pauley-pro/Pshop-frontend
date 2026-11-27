"use client";

import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { FiArrowRight, FiHeart, FiTrash2 } from "react-icons/fi";
import { Link } from "@/lib/router-compat";
import ProductCard from "@components/Route/ProductCard/ProductCard";
import { removeFromWishlist } from "@/redux/actions/wishlist";

const Wishlist = () => {
  const dispatch: any = useDispatch();
  const { wishlist = [] } = useSelector((state: any) => state.wishlist ?? {});

  const clearWishlist = () => wishlist.forEach((item: any) => dispatch(removeFromWishlist(item)));

  return (
    <div className="min-h-screen bg-[#f7faff]">
      <main className="mx-auto w-full max-w-[1440px] px-4 pb-14 pt-5 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-sm text-slate-500">
          <Link href="/" className="hover:text-blue-700">Home</Link><span>›</span><span className="text-slate-700">My Wishlist</span>
        </nav>

        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#0a2e5c] sm:text-4xl">My Wishlist</h1>
            <p className="mt-1 text-sm text-slate-500 sm:text-base">Save your favorite products and buy them later.</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500">{wishlist.length} {wishlist.length === 1 ? "Item" : "Items"}</span>
            {wishlist.length > 0 && <button type="button" onClick={clearWishlist} className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:text-red-700"><FiTrash2 /> Clear Wishlist</button>}
          </div>
        </div>

        {wishlist.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {wishlist.map((product: any) => <ProductCard key={product._id} data={product} featured showStock />)}
            </div>

            <div className="mt-5 flex flex-col items-start gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_5px_20px_rgba(10,46,92,0.04)] sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-rose-50 text-2xl text-red-500"><FiHeart /></span>
                <div><h2 className="font-bold text-[#0a2e5c]">Discover more products</h2><p className="mt-0.5 text-sm text-slate-500">Explore products from stores across the marketplace.</p></div>
              </div>
              <Link href="/products" className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 to-[#ff4b18] px-4 text-sm font-bold text-white transition hover:brightness-105">Continue Shopping <FiArrowRight /></Link>
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-slate-100 bg-white px-6 py-16 text-center shadow-sm">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-rose-50 text-2xl text-red-500"><FiHeart /></span>
            <h2 className="mt-4 text-xl font-bold text-[#0a2e5c]">Your wishlist is empty</h2>
            <p className="mt-2 text-sm text-slate-500">Save products you love and come back to them anytime.</p>
            <Link href="/products" className="mt-5 inline-flex rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-700">Explore Products</Link>
          </div>
        )}
      </main>
    </div>
  );
};

export default Wishlist;
