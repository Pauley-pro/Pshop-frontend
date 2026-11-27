"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { toast } from "react-toastify";
import {
  AiOutlineArrowLeft,
  AiOutlineCalendar,
  AiOutlineCheckCircle,
  AiOutlineClockCircle,
  AiOutlineEnvironment,
  AiOutlineInbox,
  AiOutlineLoading3Quarters,
  AiOutlinePhone,
  AiOutlineShopping,
  AiOutlineCreditCard,
  AiOutlineUser,
} from "react-icons/ai";
import { BsFillBagFill } from "react-icons/bs";

import { Link, useNavigate, useParams } from "@/lib/router-compat";
import { getAllOrdersOfShop } from "@/redux/actions/order";
import { server } from "@/lib/server";

const BRAND = "#0a2e5c";

const ORDER_STATUSES = [
  "Processing",
  "Transferred to delivery partner",
  "Shipping",
  "Received",
  "On the way",
  "Delivered",
];

const REFUND_STATUSES = ["Processing refund", "Refund Success"];

const formatCurrency = (value: number | string | undefined) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const formatDate = (date?: string) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Date unavailable";

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getStatusStyle = (status?: string) => {
  switch (status) {
    case "Delivered":
    case "Refund Success":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";

    case "Shipping":
    case "On the way":
    case "Transferred to delivery partner":
      return "bg-blue-50 text-blue-700 ring-blue-200";

    case "Processing refund":
      return "bg-orange-50 text-orange-700 ring-orange-200";

    case "Received":
      return "bg-violet-50 text-violet-700 ring-violet-200";

    default:
      return "bg-amber-50 text-amber-700 ring-amber-200";
  }
};

const ShopOrderDetails = () => {
  const dispatch: any = useDispatch();
  const navigate = useNavigate();
  const params = useParams();

  const { orders = [], isLoading } = useSelector(
    (state: any) => state.order
  );

  const { seller } = useSelector((state: any) => state.seller);

  const orderId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [status, setStatus] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (seller?._id) {
      dispatch(getAllOrdersOfShop(seller._id));
    }
  }, [dispatch, seller?._id]);

  const data = useMemo(
    () =>
      Array.isArray(orders)
        ? orders.find((item: any) => item._id === orderId)
        : undefined,
    [orders, orderId]
  );

  useEffect(() => {
    if (data?.status) {
      setStatus(data.status);
    }
  }, [data?._id, data?.status]);

  const isRefundOrder =
    data?.status === "Processing refund" ||
    data?.status === "Refund Success";

  const availableStatuses = isRefundOrder
    ? REFUND_STATUSES
    : ORDER_STATUSES;

  const currentStatusIndex = availableStatuses.indexOf(data?.status || "");

  const statusOptions =
    currentStatusIndex >= 0
      ? availableStatuses.slice(currentStatusIndex)
      : availableStatuses;

  const totalItems = (data?.cart || []).reduce(
    (total: number, item: any) => total + (Number(item.qty) || 0),
    0
  );

  const handleStatusUpdate = async () => {
    if (!orderId || !data) {
      toast.error("Order details are not available.");
      return;
    }

    if (!status || status === data.status) {
      toast.info("Please select a different order status.");
      return;
    }

    setIsUpdating(true);

    try {
      if (isRefundOrder) {
        await axios.put(
          `${server}/order/order-refund-success/${orderId}`,
          { status },
          { withCredentials: true }
        );
      } else {
        await axios.put(
          `${server}/order/update-order-status/${orderId}`,
          { status },
          { withCredentials: true }
        );
      }

      toast.success("Order status updated successfully.");

      if (seller?._id) {
        await dispatch(getAllOrdersOfShop(seller._id));
      }

      if (!isRefundOrder) {
        navigate("/dashboard-orders");
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Unable to update the order status. Please try again."
      );
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading && !data) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 bg-[#f5f7fb]">
        <div className="h-11 w-11 animate-spin rounded-full border-4 border-blue-100 border-t-[#0a2e5c]" />
        <p className="text-sm font-medium text-slate-500">
          Loading order details...
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#f5f7fb] px-4 py-10">
        <div className="w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-[#0a2e5c]">
            <AiOutlineInbox size={30} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-800">
            Order not found
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            We couldn't find this order in your store. It may still be loading
            or may not belong to your shop.
          </p>

          <Link href="/dashboard-orders">
            <button className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0a2e5c] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#123d73]">
              <AiOutlineArrowLeft />
              Back to orders
            </button>
          </Link>
        </div>
      </div>
    );
  }

  const shippingAddress = data.shippingAddress || {};
  const customer = data.user || {};
  const paymentStatus = data.paymentInfo?.status || "Not Paid";

  return (
    <div className="min-h-screen bg-[#f5f7fb] px-3 py-5 sm:px-5 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-[1500px] space-y-6">
        {/* Page heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-slate-400">
              <span>Seller Dashboard</span>
              <span>/</span>
              <span>Orders</span>
              <span>/</span>
              <span className="text-[#0a2e5c]">Details</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-[#0a2e5c]">
                <BsFillBagFill size={23} />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[#0a2e5c] sm:text-3xl">
                  Order Details
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Review customer information and manage order fulfillment.
                </p>
              </div>
            </div>
          </div>

          <Link href="/dashboard-orders">
            <button className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50">
              <AiOutlineArrowLeft size={17} />
              Back to Orders
            </button>
          </Link>
        </div>

        {/* Order summary banner */}
        <div className="overflow-hidden rounded-2xl bg-[#0a2e5c] shadow-sm">
          <div className="flex flex-col gap-5 p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-medium text-blue-200">
                Order reference
              </p>

              <h2 className="mt-2 break-all text-xl font-bold text-white sm:text-2xl">
                #{data._id}
              </h2>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-blue-100">
                <span className="inline-flex items-center gap-2">
                  <AiOutlineCalendar size={17} />
                  {formatDate(data.createdAt)}
                </span>

                <span className="inline-flex items-center gap-2">
                  <AiOutlineShopping size={17} />
                  {totalItems} {totalItems === 1 ? "item" : "items"}
                </span>
              </div>
            </div>

            <div className="flex flex-col items-start gap-2 lg:items-end">
              <p className="text-sm text-blue-200">Order total</p>

              <p className="text-3xl font-bold text-white sm:text-4xl">
                {formatCurrency(data.totalPrice)}
              </p>

              <span
                className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(
                  data.status
                )}`}
              >
                {data.status || "Processing"}
              </span>
            </div>
          </div>
        </div>

        {/* Quick information cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c]">
              <AiOutlineShopping size={23} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Items ordered</p>
              <p className="mt-1 text-xl font-bold text-slate-800">
                {totalItems}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <AiOutlineCheckCircle size={23} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Payment status</p>
              <p className="mt-1 text-xl font-bold text-slate-800">
                {paymentStatus}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:col-span-2 xl:col-span-1">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
              <AiOutlineClockCircle size={23} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Order placed</p>
              <p className="mt-1 text-xl font-bold text-slate-800">
                {formatDate(data.createdAt)}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
          {/* Main column */}
          <div className="space-y-6 xl:col-span-2">
            {/* Ordered products */}
            <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
                <h3 className="text-lg font-bold text-slate-800">
                  Ordered Products
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Products included in this order.
                </p>
              </div>

              <div className="divide-y divide-slate-100 px-5 sm:px-6">
                {(data.cart || []).map((item: any, index: number) => {
                  const quantity = Number(item.qty) || 0;
                  const unitPrice = Number(item.discountPrice) || 0;

                  return (
                    <div
                      key={item._id || item.id || `${item.name}-${index}`}
                      className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center"
                    >
                      <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                        {item.images?.[0]?.url ? (
                          <img
                            src={item.images[0].url}
                            alt={item.name || "Ordered product"}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-slate-300">
                            <AiOutlineShopping size={30} />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h4 className="break-words font-semibold text-slate-800">
                          {item.name || "Unnamed product"}
                        </h4>

                        <p className="mt-2 text-sm text-slate-500">
                          Unit price: {formatCurrency(unitPrice)}
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                          Quantity: {quantity}
                        </p>
                      </div>

                      <div className="sm:text-right">
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                          Subtotal
                        </p>

                        <p className="mt-1 text-lg font-bold text-[#0a2e5c]">
                          {formatCurrency(unitPrice * quantity)}
                        </p>
                      </div>
                    </div>
                  );
                })}

                {(!data.cart || data.cart.length === 0) && (
                  <div className="py-10 text-center text-sm text-slate-500">
                    No product items were found for this order.
                  </div>
                )}
              </div>

              {/* Total */}
              <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-5 sm:px-6">
                <div className="ml-auto flex max-w-sm items-center justify-between gap-4">
                  <span className="font-medium text-slate-600">
                    Order total
                  </span>
                  <span className="text-xl font-bold text-[#0a2e5c]">
                    {formatCurrency(data.totalPrice)}
                  </span>
                </div>
              </div>
            </section>

            {/* Shipping address */}
            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c]">
                  <AiOutlineEnvironment size={22} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-800">
                    Shipping Address
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Delivery destination for this order.
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <AiOutlineEnvironment
                    className="mt-0.5 shrink-0 text-slate-400"
                    size={18}
                  />
                  <p className="leading-6 text-slate-700">
                    {[shippingAddress.address1, shippingAddress.address2]
                      .filter(Boolean)
                      .join(", ") || "Address not provided"}
                    <br />
                    {[shippingAddress.city, shippingAddress.state]
                      .filter(Boolean)
                      .join(", ")}
                    {shippingAddress.country
                      ? `, ${shippingAddress.country}`
                      : ""}
                    {shippingAddress.zipCode
                      ? ` ${shippingAddress.zipCode}`
                      : ""}
                  </p>
                </div>

                {customer.name && (
                  <div className="flex items-center gap-3 text-slate-600">
                    <AiOutlineUser
                      className="shrink-0 text-slate-400"
                      size={18}
                    />
                    <span>{customer.name}</span>
                  </div>
                )}

                {customer.phoneNumber && (
                  <div className="flex items-center gap-3 text-slate-600">
                    <AiOutlinePhone
                      className="shrink-0 text-slate-400"
                      size={18}
                    />
                    <span>{customer.phoneNumber}</span>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Payment information */}
            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <AiOutlineCreditCard size={22} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-800">
                    Payment Information
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Transaction status
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3">
                <span className="text-sm text-slate-500">
                  Payment status
                </span>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    paymentStatus.toLowerCase() === "paid"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {paymentStatus}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <span className="text-sm text-slate-500">
                  Total amount
                </span>
                <span className="font-bold text-slate-800">
                  {formatCurrency(data.totalPrice)}
                </span>
              </div>
            </section>

            {/* Update status */}
            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                  <AiOutlineClockCircle size={22} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-800">
                    Update Order Status
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Manage order progress.
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="order-status"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Current status
                </label>

                <span
                  className={`mb-4 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(
                    data.status
                  )}`}
                >
                  {data.status || "Processing"}
                </span>

                <label
                  htmlFor="order-status"
                  className="mb-2 mt-4 block text-sm font-semibold text-slate-700"
                >
                  Select new status
                </label>

                <select
                  id="order-status"
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                  disabled={
                    isUpdating ||
                    data.status === "Delivered" ||
                    data.status === "Refund Success"
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#0a2e5c] focus:ring-4 focus:ring-blue-50 disabled:cursor-not-allowed disabled:bg-slate-50"
                >
                  {statusOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>

                <p className="mt-3 text-xs leading-5 text-slate-400">
                  Select the appropriate next status, then save your changes.
                </p>

                <button
                  type="button"
                  onClick={handleStatusUpdate}
                  disabled={
                    isUpdating ||
                    !status ||
                    status === data.status ||
                    data.status === "Delivered" ||
                    data.status === "Refund Success"
                  }
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0a2e5c] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#123d73] disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  {isUpdating ? (
                    <>
                      <AiOutlineLoading3Quarters
                        className="animate-spin"
                        size={17}
                      />
                      Updating order...
                    </>
                  ) : (
                    <>
                      <AiOutlineCheckCircle size={18} />
                      Update Order Status
                    </>
                  )}
                </button>

                {data.status === "Delivered" && (
                  <p className="mt-3 text-xs leading-5 text-emerald-700">
                    This order has been delivered. No further status changes
                    are available here.
                  </p>
                )}

                {data.status === "Refund Success" && (
                  <p className="mt-3 text-xs leading-5 text-emerald-700">
                    This refund has been marked successful.
                  </p>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShopOrderDetails;