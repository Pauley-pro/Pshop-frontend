"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import Image from "next/image";
import { FaTruck } from "react-icons/fa";
import {
  AiOutlineArrowRight,
  AiOutlineCheckCircle,
  AiOutlineCreditCard,
  AiOutlineEnvironment,
  AiOutlineHeart,
  AiOutlineSafety,
  AiOutlineShopping,
} from "react-icons/ai";
import { getAllOrdersOfUser } from "@/redux/actions/order";
import Link from "@/lib/router-compat";
import styles from "@/styles/styles";
import DashboardAction from "./DashboardAction";

const Dashboard = ({ setActive }: { setActive: (value: number) => void }) => {
  const { user } = useSelector((state: any) => state.user);
  const { orders = [] } = useSelector((state: any) => state.order ?? {});
  const { wishlist = [] } = useSelector((state: any) => state.wishlist ?? {});
  const dispatch: any = useDispatch();

  useEffect(() => {
    if (user?._id) dispatch(getAllOrdersOfUser(user._id));
  }, [dispatch, user?._id]);

  const orderList = useMemo(
    () =>
      Array.isArray(orders)
        ? [...orders].sort(
            (a, b) =>
              new Date(b.createdAt || b.paidAt).getTime() -
              new Date(a.createdAt || a.paidAt).getTime()
          )
        : [],
    [orders]
  );

  const pendingCount = orderList.filter(
    (order) => !["Delivered", "Refund Success", "Cancelled"].includes(order.status)
  ).length;
  const deliveredCount = orderList.filter((order) => order.status === "Delivered").length;

  const stats = [
    { title: "Total Orders", count: orderList.length, action: "View Orders", tab: 2, icon: AiOutlineShopping, palette: "orange" },
    { title: "Pending Orders", count: pendingCount, action: "Track Order", tab: 5, icon: FaTruck, palette: "blue" },
    { title: "Delivered Orders", count: deliveredCount, action: "View Details", tab: 2, icon: AiOutlineCheckCircle, palette: "green" },
    { title: "Saved Items", count: wishlist.length, action: "Go to Wishlist", tab: 9, icon: AiOutlineHeart, palette: "rose" },
  ];

  const paletteClasses: Record<string, string> = {
    orange: "bg-orange-50 text-orange-600",
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-700",
    rose: "bg-rose-50 text-rose-600",
  };

  const statusClasses = (status: string) => {
    if (status === "Delivered") return "bg-emerald-100 text-emerald-700";
    if (status === "Shipped") return "bg-blue-100 text-blue-700";
    if (status?.toLowerCase().includes("refund")) return "bg-rose-100 text-rose-700";
    return "bg-orange-100 text-orange-700";
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <section className="relative isolate min-h-[170px] overflow-hidden rounded-2xl bg-gradient-to-r from-[#d9f0ff] via-[#c5e8ff] to-[#70bdff] px-5 py-6 text-[#0b1e55] sm:min-h-[174px] sm:px-8 sm:py-7">
        <div className="relative z-10 max-w-[72%] sm:max-w-[70%]">
          <p className="text-sm font-semibold sm:text-base">Welcome back,</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {user?.name || "Shopper"} <span aria-hidden="true">👋</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#17386d] sm:text-base">
            Manage your orders, addresses, wishlist and account settings all in one place.
          </p>
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[42%] sm:block">
          <div className="absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-[#c5e8ff]/40" />
          <Image
            src="https://res.cloudinary.com/polad/image/upload/v1792165213/heroright_ysdnyu.png"
            alt="A selection of popular online shopping products"
            fill
            sizes="(max-width: 1023px) 42vw, 600px"
            className="object-contain object-right-bottom"
          />
        </div>
      </section>

      <section aria-label="Order summary" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ title, count, action, tab, icon: Icon, palette }) => (
          <div key={title} className={`flex min-h-[116px] items-center gap-4 rounded-2xl p-4 ${paletteClasses[palette]}`}>
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white/80 text-3xl">
              <Icon />
            </span>
            <div className="min-w-0">
              <p className="text-sm text-slate-700">{title}</p>
              <p className="mt-0.5 text-2xl font-bold text-[#0b1e55]">{count}</p>
              <button
                onClick={() => setActive(tab)}
                className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800"
              >
                {action}<AiOutlineArrowRight />
              </button>
            </div>
          </div>
        ))}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_8px_30px_rgba(10,46,92,0.05)] sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold tracking-tight text-[#0b1e55]">Recent Orders</h2>
          <button onClick={() => setActive(2)} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800">
            View All Orders <AiOutlineArrowRight />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-sm text-[#0b1e55]">
            <thead>
              <tr className="border-y border-slate-100 bg-slate-50 text-slate-700">
                <th className="px-2 py-3 font-semibold">Order #</th>
                <th className="px-2 py-3 font-semibold">Date</th>
                <th className="px-2 py-3 font-semibold">Items</th>
                <th className="px-2 py-3 font-semibold">Total</th>
                <th className="px-2 py-3 font-semibold">Status</th>
                <th className="px-2 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {orderList.slice(0, 4).map((order) => {
                const cart = Array.isArray(order.cart) ? order.cart : [];
                const firstItem = cart[0];
                const firstImage = firstItem?.images?.[0]?.url || firstItem?.image_Url?.[0]?.url;
                const date = order.createdAt || order.paidAt;
                return (
                  <tr key={order._id} className="border-b border-slate-100 last:border-0">
                    <td className="whitespace-nowrap px-2 py-3 font-medium">
                      #{String(order._id || "").slice(-8).toUpperCase()}
                    </td>
                    <td className="whitespace-nowrap px-2 py-3">
                      {date && !Number.isNaN(new Date(date).getTime())
                        ? new Date(date).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })
                        : "—"}
                    </td>
                    <td className="px-2 py-2">
                      <div className="flex items-center gap-2">
                        {firstImage && (
                          <img
                            src={firstImage}
                            alt={firstItem?.name || "Ordered item"}
                            className="h-10 w-10 rounded-lg bg-slate-50 object-contain"
                          />
                        )}
                        <span className="whitespace-nowrap">
                          {cart.length} {cart.length === 1 ? "item" : "items"}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-2 py-3">
                      ${Number(order.totalPrice || 0).toFixed(2)}
                    </td>
                    <td className="px-2 py-3">
                      <span className={`inline-flex rounded-lg px-3 py-1.5 font-medium ${statusClasses(order.status)}`}>
                        {order.status || "Processing"}
                      </span>
                    </td>
                    <td className="px-2 py-3">
                      <Link
                        href={`/user/order/${order._id}`}
                        className="inline-flex whitespace-nowrap rounded-lg border border-slate-300 px-3 py-2 font-semibold text-blue-600 hover:border-blue-500 hover:bg-blue-50"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {orderList.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-9 text-center text-slate-500">
                    Your recent orders will appear here when you place an order.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <DashboardAction
          icon={AiOutlineEnvironment}
          title="Manage Addresses"
          description="Add or update your delivery addresses for a faster checkout."
          action="Manage Addresses"
          onClick={() => setActive(7)}
          tone="blue"
        />
        <DashboardAction
          icon={AiOutlineCreditCard}
          title="Payment Methods"
          description="Choose an available payment option securely when you place an order."
          action="Payment Options"
          onClick={() => setActive(10)}
          tone="orange"
        />
        <DashboardAction
          icon={AiOutlineSafety}
          title="Account Security"
          description="Keep your account safe by updating your password regularly."
          action="Change Password"
          onClick={() => setActive(6)}
          tone="green"
        />
      </section>
    </div>
  );
};

export default Dashboard;
