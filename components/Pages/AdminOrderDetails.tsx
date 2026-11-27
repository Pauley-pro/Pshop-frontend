"use client";

import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "@/lib/router-compat";
import { getAllOrdersOfAdmin } from "@/redux/actions/order";
import {
  FiArrowLeft,
  FiCalendar,
  FiCreditCard,
  FiMapPin,
  FiPackage,
  FiShoppingBag,
  FiUser,
} from "react-icons/fi";

const money = (value: unknown) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      });
};

const AdminOrderDetails = () => {
  const dispatch: any = useDispatch();
  const { id } = useParams();
  const { adminOrders, adminOrderLoading } = useSelector(
    (state: any) => state.order ?? {}
  );

  useEffect(() => {
    dispatch(getAllOrdersOfAdmin());
  }, [dispatch]);

  const orders = Array.isArray(adminOrders) ? adminOrders : [];
  const order = orders.find((item: any) => String(item._id) === String(id));
  const shipping = order?.shippingAddress ?? {};
  const customer = order?.user ?? {};
  const cart = Array.isArray(order?.cart) ? order.cart : [];
  const status = String(order?.status || "Unknown");
  const statusColor = status.toLowerCase() === "delivered"
    ? "bg-emerald-50 text-emerald-700"
    : status.toLowerCase() === "cancelled"
      ? "bg-red-50 text-red-700"
      : status.toLowerCase() === "pending"
        ? "bg-amber-50 text-amber-700"
        : "bg-blue-50 text-blue-700";

  return (
    <main className="min-h-screen min-w-0 w-full bg-[#f4f7fc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-[1200px]">
        <Link
          href="/admin-orders"
          className="mb-5 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0a2e5c] shadow-sm transition hover:border-blue-200 hover:bg-blue-50"
        >
          <FiArrowLeft /> Back to orders
        </Link>

        {adminOrderLoading && !order ? (
          <div className="flex min-h-[320px] items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#ff5a1f]" />
          </div>
        ) : !order ? (
          <section className="rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm">
            <FiShoppingBag className="mx-auto text-3xl text-slate-300" />
            <h1 className="mt-3 text-xl font-bold text-[#0a2e5c]">Order not found</h1>
            <p className="mt-2 text-sm text-slate-500">No order matches this ID.</p>
          </section>
        ) : (
          <>
            <section className="mb-5 flex flex-col justify-between gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#ff5a1f]">Order details</p>
                <h1 className="mt-2 text-2xl font-extrabold text-[#0a2e5c]">Order overview</h1>
                <p className="mt-2 break-all font-mono text-xs text-slate-500 sm:text-sm">ID: {String(order._id).toUpperCase()}</p>
              </div>
              <span className={`inline-flex w-fit items-center rounded-full px-4 py-2 text-sm font-semibold capitalize ${statusColor}`}>
                {status}
              </span>
            </section>

            <section className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              <article className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <h2 className="flex items-center gap-2 font-bold text-[#0a2e5c]"><FiUser className="text-blue-600" /> Customer</h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div><dt className="text-slate-400">Name</dt><dd className="font-semibold text-slate-700">{customer.name || "—"}</dd></div>
                  <div><dt className="text-slate-400">Email</dt><dd className="break-all font-semibold text-slate-700">{customer.email || "—"}</dd></div>
                  <div><dt className="text-slate-400">Phone</dt><dd className="font-semibold text-slate-700">{customer.phoneNumber || "—"}</dd></div>
                </dl>
              </article>

              <article className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <h2 className="flex items-center gap-2 font-bold text-[#0a2e5c]"><FiMapPin className="text-orange-500" /> Shipping & payment</h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div>
                    <dt className="text-slate-400">Shipping address</dt>
                    <dd className="font-semibold leading-5 text-slate-700">
                      {[shipping.address1, shipping.address2, shipping.city, shipping.state, shipping.zipCode, shipping.country].filter(Boolean).join(", ") || "—"}
                    </dd>
                  </div>
                  <div className="flex flex-wrap gap-x-8 gap-y-3">
                    <div><dt className="text-slate-400">Payment status</dt><dd className="flex items-center gap-1.5 font-semibold text-slate-700"><FiCreditCard /> {order.paymentInfo?.status || "Not paid"}</dd></div>
                    <div><dt className="text-slate-400">Placed</dt><dd className="flex items-center gap-1.5 font-semibold text-slate-700"><FiCalendar /> {formatDate(order.createdAt)}</dd></div>
                  </div>
                </dl>
              </article>
            </section>

            <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
                <h2 className="flex items-center gap-2 font-bold text-[#0a2e5c]"><FiPackage className="text-blue-600" /> Items in this order</h2>
                <span className="text-sm text-slate-500">{cart.reduce((sum: number, item: any) => sum + (Number(item.qty) || 0), 0)} items</span>
              </div>

              <div className="divide-y divide-slate-100">
                {cart.map((item: any, index: number) => {
                  const unitPrice = Number(item.discountPrice ?? item.price) || 0;
                  const image = item.images?.[0]?.url ?? item.image_Url?.[0]?.url;
                  return (
                    <article key={item._id ?? `${item.name}-${index}`} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                      <div className="flex min-w-0 flex-1 items-center gap-4">
                        {image ? <img src={image} alt={item.name || "Product"} className="h-16 w-16 shrink-0 rounded-xl bg-slate-50 object-contain" /> : <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-300"><FiPackage size={24} /></div>}
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-800">{item.name || "Product"}</p>
                          <p className="mt-1 text-sm text-slate-500">{item.shop?.name || "Marketplace seller"} · Qty {Number(item.qty) || 0}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-4 text-sm sm:justify-end">
                        <span className="text-slate-500">{money(unitPrice)} each</span>
                        <strong className="min-w-24 text-right text-[#0a2e5c]">{money(unitPrice * (Number(item.qty) || 0))}</strong>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="flex justify-end border-t border-slate-100 bg-slate-50/70 px-5 py-5 sm:px-6">
                <div className="flex w-full max-w-xs items-center justify-between text-lg font-extrabold text-[#0a2e5c]">
                  <span>Order total</span><span>{money(order.totalPrice)}</span>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
};

export default AdminOrderDetails;
