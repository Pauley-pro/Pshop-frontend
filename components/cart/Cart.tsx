"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "@/lib/router-compat";
import { useDispatch, useSelector } from "react-redux";
import { addTocart, removeFromCart } from "../../src/redux/actions/cart";
import { toast } from "react-toastify";

import {
  FiArrowLeft,
  FiArrowRight,
  FiInfo,
  FiLock,
  FiMinus,
  FiPlus,
  FiShield,
  FiShoppingBag,
  FiTruck,
  FiX,
} from "react-icons/fi";

const BRAND = "#0a2e5c";
const ACCENT = "#ff5a1f";

// Change this value if your checkout uses a different estimated tax rate.
const ESTIMATED_TAX_RATE = 0.08;

const formatPrice = (amount: number) =>
  amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const getProductId = (item: any) =>
  String(item._id || item.id || item.productId || "");

const getProductImage = (item: any) =>
  item?.images?.[0]?.url || item?.image || "";

const Cart = ({ setOpenCart }: any) => {
  const { cart = [] } = useSelector((state: any) => state.cart);
  const dispatch: any = useDispatch();

  const [mounted, setMounted] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  useEffect(() => {
    setMounted(true);

    const previousOverflow = document.body.style.overflow;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenCart(false);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [setOpenCart]);

  // Select newly added products by default and remove stale selections.
  useEffect(() => {
    const currentIds = cart.map((item: any) => getProductId(item));

    setSelectedItems((previous) => {
      const validPrevious = previous.filter((id) =>
        currentIds.includes(id)
      );

      const newlyAdded = currentIds.filter(
        (id: string) => !validPrevious.includes(id)
      );

      return [...validPrevious, ...newlyAdded];
    });
  }, [cart]);

  const totalItems = useMemo(
    () =>
      cart.reduce(
        (total: number, item: any) =>
          total + Math.max(0, Number(item.qty) || 0),
        0
      ),
    [cart]
  );

  const selectedProducts = useMemo(
    () =>
      cart.filter((item: any) =>
        selectedItems.includes(getProductId(item))
      ),
    [cart, selectedItems]
  );

  const selectedQuantity = selectedProducts.reduce(
    (total: number, item: any) =>
      total + Math.max(0, Number(item.qty) || 0),
    0
  );

  const subtotal = selectedProducts.reduce(
    (total: number, item: any) =>
      total +
      Math.max(0, Number(item.discountPrice) || 0) *
        Math.max(0, Number(item.qty) || 0),
    0
  );

  const estimatedTax = subtotal * ESTIMATED_TAX_RATE;
  const shipping = 0;
  const total = subtotal + estimatedTax + shipping;

  const allSelected =
    cart.length > 0 &&
    cart.every((item: any) =>
      selectedItems.includes(getProductId(item))
    );

  const toggleProduct = (item: any) => {
    const id = getProductId(item);

    setSelectedItems((previous) =>
      previous.includes(id)
        ? previous.filter((selectedId) => selectedId !== id)
        : [...previous, id]
    );
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedItems([]);
    } else {
      setSelectedItems(
        cart.map((item: any) => getProductId(item))
      );
    }
  };

  const removeFromCartHandler = (item: any) => {
    dispatch(removeFromCart(item));
    toast.success("Product removed from cart");
  };

  const removeSelectedItems = () => {
    if (selectedProducts.length === 0) {
      toast.info("Select at least one product to remove");
      return;
    }

    selectedProducts.forEach((item: any) => {
      dispatch(removeFromCart(item));
    });

    setSelectedItems((previous) =>
      previous.filter(
        (id) =>
          !selectedProducts.some(
            (item: any) => getProductId(item) === id
          )
      )
    );

    toast.success(
      `${selectedProducts.length} ${
        selectedProducts.length === 1 ? "product" : "products"
      } removed from cart`
    );
  };

  const quantityChangeHandler = (item: any) => {
    dispatch(addTocart(item));
  };

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100000] flex justify-end">
      {/* Background overlay */}
      <button
        type="button"
        aria-label="Close shopping cart"
        onClick={() => setOpenCart(false)}
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]"
      />

      {/* Main cart drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className="
          relative z-10 ml-auto flex h-full w-full flex-col
          overflow-hidden bg-[#f8faff] shadow-2xl
          sm:max-w-[90vw] lg:max-w-[50vw]
        "
      >
        {/* Header */}
        <header className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
              <FiShoppingBag
                size={21}
                className="text-[#0a2e5c]"
              />
            </div>

            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-[#0a2e5c] sm:text-2xl">
                Shopping Cart
              </h2>

              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Review your items and proceed to checkout.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-500 sm:block">
              {totalItems} {totalItems === 1 ? "Item" : "Items"}
            </span>

            <button
              type="button"
              aria-label="Close shopping cart"
              onClick={() => setOpenCart(false)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500"
            >
              <FiX size={19} />
            </button>
          </div>
        </header>

        {/* Empty cart */}
        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-50">
              <FiShoppingBag
                size={38}
                className="text-[#0a2e5c]"
              />
            </div>

            <h3 className="mt-5 text-2xl font-extrabold text-slate-900">
              Your cart is empty
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
              Discover something you'll love and add it to your
              shopping cart.
            </p>

            <button
              type="button"
              onClick={() => setOpenCart(false)}
              className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-lg px-6 text-sm font-bold text-white transition hover:opacity-90"
              style={{ backgroundColor: ACCENT }}
            >
              Continue Shopping
              <FiArrowRight size={16} />
            </button>
          </div>
        ) : (
          /*
           * Main layout:
           * Left: independently scrollable product list.
           * Right: Order Summary remains in its own column.
           */
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
            {/* =========================================
                LEFT: SHOPPING CART
            ========================================== */}
            <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
              {/* Independently scrollable product listing */}
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4 pt-4 sm:px-6 sm:pt-5">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">
                      Your Items
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      {totalItems}{" "}
                      {totalItems === 1 ? "item" : "items"} in your cart
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (cart.length === 0) return;

                      cart.forEach((item: any) =>
                        dispatch(removeFromCart(item))
                      );

                      setSelectedItems([]);
                      toast.success("Cart cleared successfully");
                    }}
                    className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-red-500 transition hover:text-red-700"
                  >
                    <FiX size={15} />
                    Clear Cart
                  </button>
                </div>

                {/* Product cards */}
                <div className="space-y-3">
                  {cart.map((item: any, index: number) => (
                    <CartSingle
                      key={getProductId(item) || index}
                      data={item}
                      selected={selectedItems.includes(
                        getProductId(item)
                      )}
                      onToggle={() => toggleProduct(item)}
                      quantityChangeHandler={quantityChangeHandler}
                      removeFromCartHandler={removeFromCartHandler}
                    />
                  ))}
                </div>

                {/* Select all / remove selected */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 sm:text-sm">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                      className="h-4 w-4 cursor-pointer accent-[#ff5a1f]"
                    />

                    Select All ({cart.length})
                  </label>

                  <button
                    type="button"
                    onClick={removeSelectedItems}
                    disabled={selectedProducts.length === 0}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                  >
                    <FiX size={15} />
                    Remove Selected
                  </button>
                </div>

                {/* Continue shopping */}
                <div className="pb-2 pt-4">
                  <button
                    type="button"
                    onClick={() => setOpenCart(false)}
                    className="inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-[#0a2e5c]/30 bg-white px-4 text-sm font-semibold text-[#0a2e5c] transition hover:bg-blue-50 sm:w-[195px]"
                  >
                    <FiArrowLeft size={16} />
                    Continue Shopping
                  </button>
                </div>
              </div>
            </section>

            {/* =========================================
                RIGHT: ORDER SUMMARY
            ========================================== */}
            <aside
              className="
                flex max-h-[48%] w-full shrink-0 flex-col overflow-y-auto
                overscroll-contain border-t border-slate-200 bg-white p-4 sm:p-5
                lg:sticky lg:top-0 lg:h-full lg:max-h-full lg:self-start
                lg:w-[260px] lg:border-l lg:border-t-0
                xl:w-[300px]
              "
            >
              <div className="mb-5 flex items-center gap-2">
                <FiShoppingBag
                  size={19}
                  className="text-[#0a2e5c]"
                />

                <h3 className="text-base font-extrabold text-[#0a2e5c]">
                  Order Summary
                </h3>
              </div>

              {/* Subtotal */}
              <div className="space-y-4 border-b border-slate-100 pb-4">
                <div className="flex items-start justify-between gap-3 text-sm">
                  <span className="text-slate-600">
                    Subtotal ({selectedQuantity}{" "}
                    {selectedQuantity === 1 ? "item" : "items"})
                  </span>

                  <span className="shrink-0 font-semibold text-slate-900">
                    ${formatPrice(subtotal)}
                  </span>
                </div>

                {/* Shipping */}
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-1.5 text-slate-600">
                    Shipping
                    <span title="Final shipping cost is determined at checkout">
                      <FiInfo
                        size={13}
                        className="text-slate-400"
                      />
                    </span>
                  </span>

                  <span className="font-semibold text-slate-900">
                    ${formatPrice(shipping)}
                  </span>
                </div>

                <p className="text-xs font-medium text-emerald-600">
                  Free shipping
                </p>

                {/* Estimated tax */}
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-600">
                    Tax (Estimated)
                  </span>

                  <span className="shrink-0 font-semibold text-slate-900">
                    ${formatPrice(estimatedTax)}
                  </span>
                </div>

                <p className="text-[11px] leading-4 text-slate-400">
                  Tax is an estimate. The final amount may vary at
                  checkout.
                </p>
              </div>

              {/* Total */}
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 py-4">
                <span className="text-base font-extrabold text-[#0a2e5c]">
                  Total
                </span>

                <span className="text-xl font-extrabold text-[#0a2e5c]">
                  ${formatPrice(total)}
                </span>
              </div>

              {/* Checkout button */}
              <Link
                href="/checkout"
                onClick={() => setOpenCart(false)}
                className={`mt-4 flex h-[46px] w-full items-center justify-center gap-2 rounded-lg px-3 text-sm font-bold text-white transition hover:brightness-105 ${
                  selectedProducts.length === 0
                    ? "pointer-events-none opacity-50"
                    : ""
                }`}
                style={{
                  background: `linear-gradient(110deg, ${ACCENT}, #ff751a)`,
                }}
              >
                <FiLock size={16} />
                Proceed to Checkout
              </Link>

              {/* Accepted payment methods */}
              <div className="mt-5">
                <p className="mb-3 text-xs font-semibold text-slate-700">
                  We accept
                </p>

                <div className="grid grid-cols-5 gap-1.5">
                  {[
                    { name: "VISA", style: "italic text-blue-700" },
                    { name: "Mastercard", style: "text-red-500" },
                    { name: "AMEX", style: "text-blue-600" },
                    { name: "PayPal", style: "italic text-blue-800" },
                    { name: "Discover", style: "text-orange-600" },
                  ].map((payment) => (
                    <div
                      key={payment.name}
                      title={payment.name}
                      className={`flex h-7 min-w-0 items-center justify-center overflow-hidden rounded border border-slate-200 bg-white px-0.5 text-[9px] font-extrabold ${payment.style}`}
                    >
                      {payment.name}
                    </div>
                  ))}
                </div>
              </div>

              {/* Shipping and security reassurance */}
              <div className="mt-5 border-t border-slate-100 pt-4">
                <div className="flex items-start gap-3">
                  <FiTruck
                    size={23}
                    className="mt-0.5 shrink-0 text-[#0a2e5c]"
                  />

                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      Free Shipping
                    </p>

                    <p className="mt-1 text-xs leading-4 text-slate-500">
                      On eligible orders.
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-start gap-3">
                  <FiShield
                    size={23}
                    className="mt-0.5 shrink-0 text-[#0a2e5c]"
                  />

                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      Secure Payment
                    </p>

                    <p className="mt-1 text-xs leading-4 text-slate-500">
                      Your checkout is protected.
                    </p>
                  </div>
                </div>
              </div>

              {/* View full cart */}
              <Link
                href="/cart"
                onClick={() => setOpenCart(false)}
                className="mt-5 flex h-[40px] w-full items-center justify-center rounded-lg border border-slate-200 text-sm font-semibold text-[#0a2e5c] transition hover:bg-blue-50"
              >
                View Full Cart
              </Link>
            </aside>
          </div>
        )}
      </aside>
    </div>,
    document.body
  );
};

/* =====================================================
   INDIVIDUAL CART PRODUCT
===================================================== */

const CartSingle = ({
  data,
  selected,
  onToggle,
  quantityChangeHandler,
  removeFromCartHandler,
}: any) => {
  const [value, setValue] = useState(Number(data.qty) || 1);

  useEffect(() => {
    setValue(Number(data.qty) || 1);
  }, [data.qty]);

  const unitPrice = Math.max(
    0,
    Number(data.discountPrice) || 0
  );

  const originalPrice = Math.max(
    0,
    Number(data.originalPrice) || 0
  );

  const imageUrl = getProductImage(data);

  const increment = () => {
    const stock = Number(data.stock);

    if (
      Number.isFinite(stock) &&
      stock > 0 &&
      value >= stock
    ) {
      toast.error("Product stock limit reached!");
      return;
    }

    const nextValue = value + 1;

    setValue(nextValue);

    quantityChangeHandler({
      ...data,
      qty: nextValue,
    });
  };

  const decrement = () => {
    if (value <= 1) return;

    const nextValue = value - 1;

    setValue(nextValue);

    quantityChangeHandler({
      ...data,
      qty: nextValue,
    });
  };

  return (
    <article
      className={`group rounded-xl border bg-white p-3 shadow-sm transition duration-200 hover:shadow-md sm:p-4 ${
        selected
          ? "border-blue-100"
          : "border-slate-100"
      }`}
    >
      <div className="flex items-center gap-2.5 sm:gap-4">
        {/* Product selection */}
        <div className="shrink-0">
          <input
            type="checkbox"
            aria-label={`Select ${data.name}`}
            checked={selected}
            onChange={onToggle}
            className="h-[17px] w-[17px] cursor-pointer accent-[#ff5a1f]"
          />
        </div>

        {/* Product image */}
        <Link
          href={`/product/${data._id}`}
          className="flex h-[86px] w-[86px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-50 sm:h-[120px] sm:w-[125px]"
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={data.name || "Product"}
              className="h-full w-full object-contain p-2 transition duration-300 group-hover:scale-105"
            />
          ) : (
            <FiShoppingBag
              size={30}
              className="text-slate-300"
            />
          )}
        </Link>

        {/* Product details */}
        <div className="flex min-w-0 flex-1 flex-col self-stretch">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h4 className="line-clamp-2 text-[13px] font-extrabold leading-5 text-[#0a2e5c] sm:text-sm">
                {data.name}
              </h4>

              {data.shop?.name && (
                <p className="mt-1 truncate text-xs text-slate-500">
                  {data.shop.name}
                </p>
              )}

              {data.color && (
                <p className="mt-1 text-xs text-slate-500">
                  Color: {data.color}
                </p>
              )}

              {data.size && (
                <p className="mt-1 text-xs text-slate-500">
                  Size: {data.size}
                </p>
              )}

              {Number(data.stock) > 0 && (
                <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  In Stock
                </span>
              )}
            </div>

            {/* Remove item */}
            <button
              type="button"
              aria-label={`Remove ${data.name} from cart`}
              onClick={() => removeFromCartHandler(data)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-red-500 transition hover:bg-red-50"
            >
              <FiX size={17} />
            </button>
          </div>

          {/* Price and quantity */}
          <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-3">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-base font-extrabold text-[#ff5a1f] sm:text-lg">
                ${formatPrice(unitPrice)}
              </span>

              {originalPrice > unitPrice && (
                <span className="text-xs text-slate-400 line-through">
                  ${formatPrice(originalPrice)}
                </span>
              )}
            </div>

            {/* Quantity controls */}
            <div className="inline-flex h-9 shrink-0 items-center overflow-hidden rounded-lg border border-slate-200 bg-white">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={value <= 1}
                onClick={decrement}
                className="flex h-full w-8 items-center justify-center text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FiMinus size={13} />
              </button>

              <span className="flex h-full min-w-9 items-center justify-center border-x border-slate-200 px-2 text-sm font-bold text-slate-800">
                {value}
              </span>

              <button
                type="button"
                aria-label="Increase quantity"
                onClick={increment}
                className="flex h-full w-8 items-center justify-center text-[#0a2e5c] transition hover:bg-blue-50"
              >
                <FiPlus size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

export default Cart;