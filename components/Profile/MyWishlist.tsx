
"use client";

import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { removeFromWishlist } from "@/redux/actions/wishlist";

import {
  FiHeart,
  FiTrash2,
  FiShoppingBag,
  FiArrowRight,
  FiPackage,
  FiBookmark,
} from "react-icons/fi";

import { AiFillStar } from "react-icons/ai";

const MyWishlist = () => {
  const { wishlist = [] } = useSelector(
    (state: any) => state.wishlist ?? {}
  );

  const dispatch: any = useDispatch();

  const getProductImage = (item: any) => {
    return (
      item.images?.[0]?.url ||
      item.image_Url?.[0]?.url ||
      item.image ||
      "/images/product-placeholder.png"
    );
  };

  const formatPrice = (price: number | string) => {
    return `US$ ${Number(price || 0).toFixed(2)}`;
  };

  const getDiscount = (price: number, originalPrice: number) => {
    if (!originalPrice || originalPrice <= price) return 0;

    return Math.round(
      ((originalPrice - price) / originalPrice) * 100
    );
  };

  const totalValue = wishlist.reduce(
    (total: number, item: any) =>
      total + Number(item.discountPrice ?? item.price ?? 0),
    0
  );

  return (
    <div className="min-h-screen bg-[#f8faff] px-3 py-6 sm:px-5 lg:px-7">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Wishlist Header */}
        {/*
        <div className="overflow-hidden rounded-2xl bg-[#0a2e5c] shadow-sm">
          <div className="relative flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">

            <div className="relative z-10">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-blue-200">
                <FiHeart size={17} />
                <span>Your personal collection</span>
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                My Wishlist
              </h1>

              <p className="mt-2 max-w-lg text-sm leading-6 text-blue-100">
                Keep all your favorite products in one place.
                Save items you love and come back to them whenever you're ready.
              </p>

              <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white">
                <FiHeart className="text-[#ff8a5e]" size={16} />
                {wishlist.length}{" "}
                {wishlist.length === 1 ? "Saved Item" : "Saved Items"}
              </div>
            </div>

            <div className="pointer-events-none absolute -right-8 -top-12 flex h-64 w-64 items-center justify-center rounded-full border-[25px] border-white/5 text-white/10">
              <FiHeart size={115} />
            </div>

            <div className="relative z-10 hidden h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-white sm:flex">
              <FiBookmark size={42} />
            </div>
          </div>
        </div>
        */}

        {/* Wishlist Statistics */}
        {/*
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Saved Products
              </p>

              <h3 className="mt-2 text-2xl font-extrabold text-[#0a2e5c]">
                {wishlist.length}
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Products in your wishlist
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-[#ff5a1f]">
              <FiHeart size={23} />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Wishlist Value
              </p>

              <h3 className="mt-2 text-2xl font-extrabold text-[#0a2e5c]">
                {formatPrice(totalValue)}
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Combined current product prices
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c]">
              <FiShoppingBag size={23} />
            </div>
          </div>
        </div>
        */}

        {/* Wishlist Products */}

        <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

          {/* Section Header */}
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <h2 className="text-lg font-extrabold text-[#0a2e5c]">
                Your Saved Products
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Products you've saved for later.
              </p>
            </div>

            {wishlist.length > 0 && (
              <span className="w-fit rounded-full bg-blue-50 px-4 py-2 text-xs font-bold text-[#0a2e5c]">
                {wishlist.length} Products
              </span>
            )}
          </div>

          {/* Empty Wishlist */}
          {wishlist.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-20 text-center">

              <div className="relative mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-orange-50 text-[#ff5a1f]">
                <FiHeart size={43} />

                <span className="absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full border-4 border-white bg-[#0a2e5c] text-white">
                  <FiPlusIcon />
                </span>
              </div>

              <h3 className="text-xl font-extrabold text-[#0a2e5c]">
                Your wishlist is empty
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                You haven't saved any products yet. Explore Pshop and add
                your favorite products to your wishlist.
              </p>

              <a
                href="/"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#ff5a1f] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#e94b16]"
              >
                Explore Products
                <FiArrowRight size={17} />
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">

              {wishlist.map((item: any) => {
                const currentPrice = Number(
                  item.discountPrice ?? item.price ?? 0
                );

                const originalPrice = Number(item.price ?? 0);

                const discount = getDiscount(
                  currentPrice,
                  originalPrice
                );

                return (
                  <article
                    key={item._id}
                    className="group overflow-hidden rounded-2xl border border-slate-100 bg-white transition duration-300 hover:-translate-y-1 hover:border-blue-100 hover:shadow-lg"
                  >
                    {/* Product Image */}
                    <div className={`relative overflow-hidden -mx-3 -mt-3 mb-2 h-[165px] w-[calc(100%+1.5rem)] rounded-t-2xl p-0 sm:h-[175px] 2xl:h-[185px]`}>

                      {discount > 0 && (
                        <span className="absolute left-3 top-3 z-10 rounded-lg bg-[#ff5a1f] px-3 py-1.5 text-[11px] font-extrabold text-white shadow-sm">
                          {discount}% OFF
                        </span>
                      )}

                      <img
                        src={getProductImage(item)}
                        alt={item.name || "Saved product"}
                        className="absolute inset-0 block h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />

                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(removeFromWishlist(item._id))
                        }
                        aria-label={`Remove ${item.name || "product"} from wishlist`}
                        title="Remove from wishlist"
                        className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-rose-500 shadow-sm transition hover:bg-rose-500 hover:text-white"
                      >
                        <FiTrash2 size={17} />
                      </button>
                    </div>

                    {/* Product Information */}
                    <div className="p-4">

                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Saved Product
                        </span>

                        <span className="flex items-center gap-1 text-[11px] font-semibold text-green-600">
                          <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                          Saved
                        </span>
                      </div>

                      <h3 className="line-clamp-2 min-h-[44px] text-sm font-bold leading-6 text-[#0a2e5c] transition group-hover:text-[#ff5a1f]">
                        {item.name || "Product"}
                      </h3>

                      {/* Rating */}
                      {item.ratings !== undefined && (
                        <div className="mt-2 flex items-center gap-1">
                          <AiFillStar
                            size={15}
                            className="text-amber-400"
                          />

                          <span className="text-xs font-bold text-slate-600">
                            {Number(item.ratings).toFixed(1)}
                          </span>

                          {item.reviews !== undefined && (
                            <span className="text-xs text-slate-400">
                              ({item.reviews} reviews)
                            </span>
                          )}
                        </div>
                      )}

                      {/* Price */}
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span className="text-lg font-extrabold text-[#0a2e5c]">
                          {formatPrice(currentPrice)}
                        </span>

                        {originalPrice > currentPrice && (
                          <span className="text-sm text-slate-400 line-through">
                            {formatPrice(originalPrice)}
                          </span>
                        )}
                      </div>

                      {/* Remove Action */}
                      <div className="mt-5 border-t border-slate-100 pt-4">
                        <button
                          type="button"
                          onClick={() =>
                            dispatch(removeFromWishlist(item._id))
                          }
                          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <FiTrash2 size={16} />
                          Remove from Wishlist
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>


        {/* Bottom Information */}
        {wishlist.length > 0 && (
          <div className="flex flex-col gap-4 rounded-2xl border border-orange-100 bg-orange-50/70 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#ff5a1f]">
                <FiPackage size={21} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#0a2e5c]">
                  Found something you love?
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Your saved products will be waiting when you're ready to shop.
                </p>
              </div>
            </div>

            <a
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a2e5c] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#123e75]"
            >
              Continue Shopping
              <FiArrowRight size={16} />
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

// Small decorative icon
const FiPlusIcon = () => (
  <span className="text-sm font-bold">+</span>
);

export default MyWishlist;
