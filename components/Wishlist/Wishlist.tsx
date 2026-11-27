
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  FiX,
  FiHeart,
  FiShoppingCart,
  FiArrowRight,
  FiTrash2,
  FiShoppingBag,
  FiPlus,
} from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "@/lib/router-compat";
import { removeFromWishlist } from "../../src/redux/actions/wishlist";
import { addTocart } from "../../src/redux/actions/cart";

const BRAND = "#0a2e5c";
const ACCENT = "#ff5a1f";

const formatPrice = (price: number) =>
  Number(price || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const getProductImage = (data: any) =>
  data?.images?.[0]?.url || data?.image || "";

const Wishlist = ({ setOpenWishlist }: any) => {
  const { wishlist = [] } = useSelector(
    (state: any) => state.wishlist ?? {}
  );

  const dispatch: any = useDispatch();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenWishlist(false);
      }
    };

    setMounted(true);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [setOpenWishlist]);

  const totalValue = useMemo(
    () =>
      wishlist.reduce(
        (total: number, item: any) =>
          total + (Number(item.discountPrice) || 0),
        0
      ),
    [wishlist]
  );

  const removeFromWishlistHandler = (data: any) => {
    dispatch(removeFromWishlist(data));
  };

  const addToCartHandler = (data: any) => {
    const newData = { ...data, qty: 1 };
    dispatch(addTocart(newData));
    setOpenWishlist(false);
  };

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100000] flex justify-end">

      {/* Background overlay */}
      <button
        type="button"
        aria-label="Close wishlist"
        onClick={() => setOpenWishlist(false)}
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-[2px]"
      />

      {/* Wishlist drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="My Wishlist"
        className="
          relative z-10 flex h-full w-full max-w-[480px]
          flex-col overflow-hidden bg-[#f8faff] shadow-2xl
          animate-in slide-in-from-right duration-300
        "
      >

        {/* Header */}
        <header className="shrink-0 border-b border-slate-100 bg-white px-5 py-5 sm:px-6">

          <div className="flex items-center justify-between">

            <div className="flex items-center gap-3">

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50">
                <FiHeart
                  size={24}
                  className="text-[#ff5a1f]"
                />
              </div>

              <div>
                <h2 className="text-xl font-extrabold tracking-tight text-[#0a2e5c]">
                  My Wishlist
                </h2>

                <p className="mt-0.5 text-xs text-slate-500">
                  Your favorite products, all in one place.
                </p>
              </div>

            </div>

            <button
              type="button"
              aria-label="Close wishlist"
              onClick={() => setOpenWishlist(false)}
              className="
                flex h-10 w-10 items-center justify-center
                rounded-full border border-slate-200
                text-slate-500 transition
                hover:border-red-200 hover:bg-red-50 hover:text-red-500
              "
            >
              <FiX size={20} />
            </button>

          </div>

          {wishlist.length > 0 && (
            <div className="mt-5 flex items-center justify-between rounded-xl bg-blue-50/80 px-4 py-3">

              <div>
                <p className="text-xs font-semibold text-slate-500">
                  SAVED PRODUCTS
                </p>

                <p className="mt-1 text-sm font-bold text-[#0a2e5c]">
                  {wishlist.length}{" "}
                  {wishlist.length === 1 ? "Product" : "Products"}
                </p>
              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white">
                <FiHeart
                  size={17}
                  className="text-[#ff5a1f]"
                />
              </div>

            </div>
          )}

        </header>

        {/* Wishlist content */}
        {wishlist.length === 0 ? (

          /* Empty wishlist */
          <div className="flex flex-1 flex-col items-center justify-center px-7 text-center">

            <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-orange-50">
              <FiHeart
                size={45}
                className="text-[#ff5a1f]"
              />

              <span className="absolute -right-1 -top-1 flex h-9 w-9 items-center justify-center rounded-full border-4 border-[#f8faff] bg-white">
                <FiPlus
                  size={16}
                  className="text-[#0a2e5c]"
                />
              </span>
            </div>

            <h3 className="mt-6 text-xl font-extrabold text-[#0a2e5c]">
              Your wishlist is empty
            </h3>

            <p className="mt-2 max-w-[280px] text-sm leading-6 text-slate-500">
              Save products you love and keep them here until
              you're ready to shop.
            </p>

            <button
              type="button"
              onClick={() => setOpenWishlist(false)}
              className="
                mt-6 inline-flex h-12 items-center gap-2
                rounded-xl px-7 text-sm font-bold text-white
                shadow-lg shadow-orange-500/20 transition
                hover:-translate-y-0.5 hover:brightness-105
              "
              style={{ backgroundColor: ACCENT }}
            >
              Start Shopping
              <FiArrowRight size={17} />
            </button>

          </div>

        ) : (

          <>
            {/* Product list */}
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">

              {wishlist.map((item: any, index: number) => (
                <WishlistSingle
                  key={item._id || item.id || index}
                  data={item}
                  removeFromWishlistHandler={removeFromWishlistHandler}
                  addToCartHandler={addToCartHandler}
                />
              ))}

            </div>

            {/* Sticky footer */}
            <footer className="shrink-0 border-t border-slate-200 bg-white p-5 sm:px-6">

              <div className="mb-4 flex items-center justify-between">

                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Combined product value
                  </p>

                  <p className="mt-1 text-xl font-extrabold text-[#0a2e5c]">
                    ${formatPrice(totalValue)}
                  </p>
                </div>

                <span className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-[#ff5a1f]">
                  {wishlist.length} Saved
                </span>

              </div>

              <Link
                href="/wishlist"
                onClick={() => setOpenWishlist(false)}
                className="
                  flex h-12 w-full items-center justify-center gap-2
                  rounded-xl border border-[#0a2e5c]/20
                  bg-white text-sm font-bold text-[#0a2e5c]
                  transition hover:bg-blue-50
                "
              >
                View Full Wishlist
                <FiArrowRight size={17} />
              </Link>

              <button
                type="button"
                onClick={() => setOpenWishlist(false)}
                className="
                  mt-3 flex h-11 w-full items-center
                  justify-center gap-2 rounded-xl
                  text-sm font-semibold text-slate-500
                  transition hover:bg-slate-50 hover:text-[#0a2e5c]
                "
              >
                <FiShoppingBag size={17} />
                Continue Shopping
              </button>

            </footer>
          </>

        )}

      </aside>
    </div>,
    document.body
  );
};

/* =====================================================
   INDIVIDUAL WISHLIST PRODUCT
===================================================== */

const WishlistSingle = ({
  data,
  removeFromWishlistHandler,
  addToCartHandler,
}: any) => {

  const imageUrl = getProductImage(data);

  const price = Number(data.discountPrice) || 0;
  const originalPrice = Number(data.originalPrice) || 0;

  return (
    <article
      className="
        group rounded-2xl border border-slate-100
        bg-white p-3 shadow-sm transition duration-200
        hover:border-blue-100 hover:shadow-md sm:p-4
      "
    >

      <div className="flex gap-3 sm:gap-4">

        {/* Product image */}
        <Link
          href={`/product/${data._id}`}
          onClick={() => {}}
          className="
            relative flex h-[105px] w-[105px] shrink-0
            items-center justify-center overflow-hidden
            rounded-xl bg-slate-50 sm:h-[120px] sm:w-[120px]
          "
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={data.name || "Wishlist product"}
              className="
                h-full w-full object-contain p-2
                transition duration-300 group-hover:scale-105
              "
            />
          ) : (
            <FiShoppingBag
              size={35}
              className="text-slate-300"
            />
          )}
        </Link>

        {/* Product information */}
        <div className="flex min-w-0 flex-1 flex-col">

          <div className="flex items-start justify-between gap-2">

            <div className="min-w-0">

              {data.shop?.name && (
                <p className="mb-1 truncate text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {data.shop.name}
                </p>
              )}

              <Link
                href={`/product/${data._id}`}
                className="
                  line-clamp-2 text-sm font-bold
                  leading-5 text-[#0a2e5c]
                  transition hover:text-[#ff5a1f]
                "
              >
                {data.name}
              </Link>

            </div>

            {/* Remove product */}
            <button
              type="button"
              aria-label={`Remove ${data.name} from wishlist`}
              title="Remove from wishlist"
              onClick={() => removeFromWishlistHandler(data)}
              className="
                flex h-8 w-8 shrink-0 items-center
                justify-center rounded-lg text-slate-400
                transition hover:bg-red-50 hover:text-red-500
              "
            >
              <FiTrash2 size={16} />
            </button>

          </div>

          {/* Price */}
          <div className="mt-auto pt-3">

            <div className="flex flex-wrap items-baseline gap-2">

              <span className="text-lg font-extrabold text-[#ff5a1f]">
                US${formatPrice(price)}
              </span>

              {originalPrice > price && (
                <span className="text-xs text-slate-400 line-through">
                  US${formatPrice(originalPrice)}
                </span>
              )}

            </div>

            {/* Add to cart */}
            <button
              type="button"
              onClick={() => addToCartHandler(data)}
              className="
                mt-3 inline-flex h-9 w-full items-center
                justify-center gap-2 rounded-lg
                bg-[#0a2e5c] px-3 text-xs font-bold
                text-white transition hover:bg-[#123e75]
              "
            >
              <FiShoppingCart size={15} />
              Add to Cart
            </button>

          </div>

        </div>

      </div>

    </article>
  );
};

export default Wishlist;
