"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FiArrowLeft, FiInfo, FiLock, FiMinus, FiPlus, FiTrash2 } from "react-icons/fi";
import { Link } from "@/lib/router-compat";
import { addTocart, removeFromCart } from "@/redux/actions/cart";

const Cart = () => {
  const dispatch: any = useDispatch();
  const { cart = [] } = useSelector((state: any) => state.cart ?? {});
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const selectionInitialized = useRef(false);

  useEffect(() => {
    setSelectedIds((current) => {
      if (!selectionInitialized.current && cart.length > 0) {
        selectionInitialized.current = true;
        return cart.map((item: any) => item._id);
      }
      return current.filter((id) => cart.some((item: any) => item._id === id));
    });
  }, [cart]);

  const itemCount = cart.reduce((total: number, item: any) => total + Number(item.qty || 0), 0);
  const subtotal = useMemo(
    () => cart.reduce((total: number, item: any) => total + Number(item.qty || 0) * Number(item.discountPrice || 0), 0),
    [cart]
  );
  const allSelected = cart.length > 0 && cart.every((item: any) => selectedIds.includes(item._id));

  const toggleSelected = (id: string) => {
    setSelectedIds((current) => current.includes(id) ? current.filter((itemId) => itemId !== id) : [...current, id]);
  };

  const removeSelected = () => {
    cart.filter((item: any) => selectedIds.includes(item._id)).forEach((item: any) => dispatch(removeFromCart(item)));
  };

  const updateQuantity = (item: any, quantity: number) => {
    if (quantity < 1 || quantity > Number(item.stock || 0)) return;
    dispatch(addTocart({ ...item, qty: quantity }));
  };

  return (
    <div className="min-h-screen bg-[#f7faff]">
      <main className="mx-auto w-full max-w-[1440px] px-4 pb-14 pt-5 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-sm text-slate-500">
          <Link href="/" className="hover:text-blue-700">Home</Link><span>›</span><span className="text-slate-700">Shopping Cart</span>
        </nav>

        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#0a2e5c] sm:text-4xl">Shopping Cart</h1>
            <p className="mt-1 text-sm text-slate-500 sm:text-base">Review your items and proceed to checkout.</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500">{itemCount} {itemCount === 1 ? "Item" : "Items"}</span>
            {cart.length > 0 && <button type="button" onClick={() => cart.forEach((item: any) => dispatch(removeFromCart(item)))} className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:text-red-700"><FiTrash2 /> Clear Cart</button>}
          </div>
        </div>

        {cart.length > 0 ? (
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(290px,0.9fr)] xl:gap-5">
            <section aria-label="Cart items" className="space-y-2.5">
              {cart.map((item: any) => {
                const stockLeft = Math.max(0, Number(item.stock || 0) - Number(item.qty || 0));
                return (
                  <article key={item._id} className="grid grid-cols-[22px_92px_minmax(0,1fr)] items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-[0_5px_20px_rgba(10,46,92,0.04)] sm:grid-cols-[24px_112px_minmax(0,1fr)_auto] sm:gap-4 sm:p-4">
                    <input type="checkbox" aria-label={`Select ${item.name}`} checked={selectedIds.includes(item._id)} onChange={() => toggleSelected(item._id)} className="h-4 w-4 accent-orange-600" />
                    <div className="grid h-[92px] place-items-center overflow-hidden rounded-xl bg-slate-50 sm:h-[112px]">
                      <img src={item.images?.[0]?.url || "/images/product-placeholder.png"} alt={item.name || "Cart product"} className="h-full w-full object-contain p-2" />
                    </div>
                    <div className="min-w-0 self-stretch py-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link href={`/product/${item._id}`} className="line-clamp-2 text-sm font-bold leading-5 text-[#0a2e5c] hover:text-blue-700 sm:text-base">{item.name}</Link>
                          {item.shop?.name && <p className="mt-0.5 truncate text-xs text-slate-500">{item.shop.name}</p>}
                        </div>
                        <button type="button" aria-label={`Remove ${item.name} from cart`} onClick={() => dispatch(removeFromCart(item))} className="shrink-0 p-1 text-red-500 transition hover:text-red-700 sm:hidden"><FiTrash2 size={16} /></button>
                      </div>
                      {(item.color || item.size) && <p className="mt-1 text-xs text-slate-500">{item.size && <>Size: {item.size}</>}{item.size && item.color && <span className="mx-1.5">|</span>}{item.color && <>Color: {item.color}</>}</p>}
                      <span className={`mt-1.5 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${stockLeft > 0 && stockLeft <= 2 ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-700"}`}>
                        {stockLeft > 0 && stockLeft <= 2 ? `Only ${stockLeft} left` : Number(item.stock || 0) > 0 ? "In Stock" : "Out of Stock"}
                      </span>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 sm:justify-start sm:gap-4">
                        <div className="flex items-baseline gap-2">
                          <span className="text-base font-extrabold text-orange-600">${Number(item.discountPrice || 0).toFixed(2)}</span>
                          {Number(item.originalPrice) > Number(item.discountPrice) && <span className="text-xs text-slate-400 line-through">${Number(item.originalPrice).toFixed(2)}</span>}
                        </div>
                        <div className="inline-flex h-8 items-center overflow-hidden rounded-lg border border-slate-200">
                          <button type="button" aria-label="Decrease quantity" disabled={Number(item.qty) <= 1} onClick={() => updateQuantity(item, Number(item.qty) - 1)} className="grid h-full w-8 place-items-center text-[#0a2e5c] hover:bg-slate-50 disabled:text-slate-300"><FiMinus size={13} /></button>
                          <span className="grid h-full min-w-8 place-items-center border-x border-slate-200 px-1 text-xs font-semibold">{item.qty}</span>
                          <button type="button" aria-label="Increase quantity" disabled={Number(item.qty) >= Number(item.stock || 0)} onClick={() => updateQuantity(item, Number(item.qty) + 1)} className="grid h-full w-8 place-items-center text-[#0a2e5c] hover:bg-slate-50 disabled:text-slate-300"><FiPlus size={13} /></button>
                        </div>
                      </div>
                    </div>
                    <button type="button" aria-label={`Remove ${item.name} from cart`} onClick={() => dispatch(removeFromCart(item))} className="hidden p-2 text-red-500 transition hover:text-red-700 sm:block"><FiTrash2 size={17} /></button>
                  </article>
                );
              })}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 py-3 text-sm">
                <label className="flex items-center gap-2 font-medium text-[#0a2e5c]">
                  <input type="checkbox" checked={allSelected} onChange={(event) => setSelectedIds(event.target.checked ? cart.map((item: any) => item._id) : [])} className="h-4 w-4 accent-orange-600" />
                  Select All ({itemCount})
                </label>
                <button type="button" disabled={selectedIds.length === 0} onClick={removeSelected} className="inline-flex items-center gap-1.5 text-slate-500 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"><FiTrash2 /> Remove Selected</button>
              </div>

              <Link href="/products" className="inline-flex items-center gap-2 rounded-lg border border-blue-300 bg-white px-4 py-2.5 text-sm font-bold text-blue-700 transition hover:bg-blue-50"><FiArrowLeft /> Continue Shopping</Link>
            </section>

            <aside className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_5px_20px_rgba(10,46,92,0.05)] sm:p-6 lg:sticky lg:top-6">
              <h2 className="text-lg font-extrabold text-[#0a2e5c]">Order Summary</h2>
              <div className="mt-5 space-y-3 border-b border-slate-100 pb-4 text-sm">
                <div className="flex justify-between gap-3 text-slate-600"><span>Subtotal ({itemCount} items)</span><span className="font-semibold text-[#0a2e5c]">${subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between gap-3 text-slate-600"><span className="flex items-center gap-1">Shipping <FiInfo size={14} /></span><span>Calculated at checkout</span></div>
              </div>
              <div className="flex justify-between gap-3 py-4 text-base font-extrabold text-[#0a2e5c]"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
              <Link href="/checkout" className="flex h-11 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 to-[#ff4b18] px-4 text-sm font-bold text-white shadow-sm transition hover:brightness-105"><FiLock /> Proceed to Checkout</Link>
              <p className="mt-3 text-center text-xs text-slate-500">Shipping and final total are confirmed at checkout.</p>
              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="mb-3 text-xs font-semibold text-[#0a2e5c]">Shopping benefits</p>
                <div className="space-y-3 text-xs text-slate-600">
                  <Benefit title="Free Shipping" detail="On qualifying orders" icon="🚚" />
                  <Benefit title="Secure Payment" detail="Protected checkout" icon="🛡️" />
                  <Benefit title="Easy Returns" detail="See item return terms" icon="↶" />
                  <Benefit title="Customer Support" detail="We are here to help" icon="♧" />
                </div>
              </div>
            </aside>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-100 bg-white px-6 py-16 text-center shadow-sm">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-orange-50 text-2xl text-orange-600">♧</span>
            <h2 className="mt-4 text-xl font-bold text-[#0a2e5c]">Your cart is empty</h2>
            <p className="mt-2 text-sm text-slate-500">Browse the store and add products you love.</p>
            <Link href="/products" className="mt-5 inline-flex rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-700">Continue Shopping</Link>
          </div>
        )}
      </main>
    </div>
  );
};

const Benefit = ({ title, detail, icon }: { title: string; detail: string; icon: string }) => (
  <div className="flex items-center gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center text-xl text-blue-700">{icon}</span><span><span className="block font-bold text-[#0a2e5c]">{title}</span><span className="block text-slate-500">{detail}</span></span></div>
);

export default Cart;
