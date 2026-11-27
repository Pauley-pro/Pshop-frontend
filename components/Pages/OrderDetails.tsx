
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "@/lib/router-compat";
import { getAllOrdersOfUser } from "@/redux/actions/order";
import { server } from "@/lib/server";

import axios from "axios";
import { toast } from "react-toastify";

import {
  FiArrowLeft,
  FiArrowRight,
  FiCheckCircle,
  FiClock,
  FiCreditCard,
  FiMapPin,
  FiPackage,
  FiRefreshCw,
  FiShoppingBag,
  FiTruck,
  FiX,
  FiMessageCircle,
  FiStar,
  FiShield,
} from "react-icons/fi";

import {
  AiFillStar,
  AiOutlineStar,
} from "react-icons/ai";

const BRAND = {
  navy: "#0a2e5c",
  orange: "#ff5a1f",
};

const OrderDetails = () => {
  const { orders } = useSelector((state: any) => state.order);
  const { user } = useSelector((state: any) => state.user);

  const dispatch: any = useDispatch();
  const { id } = useParams();

  const [open, setOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [rating, setRating] = useState(0);

  const [reviewLoading, setReviewLoading] = useState(false);
  const [refundLoading, setRefundLoading] = useState(false);
  const [refundModalOpen, setRefundModalOpen] = useState(false);

  useEffect(() => {
    if (user?._id) {
      dispatch(getAllOrdersOfUser(user._id));
    }
  }, [dispatch, user?._id]);

  const data = useMemo(
    () => orders?.find((item: any) => item._id === id),
    [orders, id]
  );

  const formatPrice = (price: number | string) =>
    `US$ ${Number(price || 0).toFixed(2)}`;

  const getStatusStyle = (status: string) => {
    const normalized = status?.toLowerCase();

    if (normalized === "delivered") {
      return {
        background: "#dcfce7",
        color: "#15803d",
        dot: "#16a34a",
        icon: <FiCheckCircle size={16} />,
      };
    }

    if (
      normalized === "cancelled" ||
      normalized === "canceled" ||
      normalized === "failed"
    ) {
      return {
        background: "#fee2e2",
        color: "#dc2626",
        dot: "#ef4444",
        icon: <FiX size={16} />,
      };
    }

    if (
      normalized === "shipped" ||
      normalized === "out for delivery"
    ) {
      return {
        background: "#dbeafe",
        color: "#1d4ed8",
        dot: "#2563eb",
        icon: <FiTruck size={16} />,
      };
    }

    if (normalized === "processing refund") {
      return {
        background: "#f3e8ff",
        color: "#7e22ce",
        dot: "#9333ea",
        icon: <FiRefreshCw size={16} />,
      };
    }

    return {
      background: "#fff3e8",
      color: "#c45b12",
      dot: "#f97316",
      icon: <FiClock size={16} />,
    };
  };

  const openReviewModal = (item: any) => {
    setSelectedItem(item);
    setRating(0);
    setComment("");
    setOpen(true);
  };

  const closeReviewModal = () => {
    if (reviewLoading) return;

    setOpen(false);
    setSelectedItem(null);
    setComment("");
    setRating(0);
  };

  // Submit product review
  const reviewHandler = async () => {
    if (!rating) {
      toast.error("Please select a star rating.");
      return;
    }

    if (!selectedItem?._id || !id) {
      toast.error("Unable to identify the product for this review.");
      return;
    }

    try {
      setReviewLoading(true);

      const res = await axios.put(
        `${server}/product/create-new-review`,
        {
          user,
          rating,
          comment,
          productId: selectedItem._id,
          orderId: id,
        },
        { withCredentials: true }
      );

      toast.success(res.data.message || "Your review was submitted!");

      setOpen(false);
      setComment("");
      setRating(0);
      setSelectedItem(null);

      dispatch(getAllOrdersOfUser(user._id));
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Unable to submit your review. Please try again."
      );
    } finally {
      setReviewLoading(false);
    }
  };

  // Request refund
  const refundHandler = () => {
    if (!id) return;
    setRefundModalOpen(true);
  };

  const confirmRefund = async () => {
    if (!id) return;

    try {
      setRefundLoading(true);
      setRefundModalOpen(false);

      const res = await axios.put(
        `${server}/order/order-refund/${id}`,
        {
          status: "Processing refund",
        },
        { withCredentials: true }
      );

      toast.success(res.data.message || "Refund request submitted.");
      dispatch(getAllOrdersOfUser(user._id));
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Unable to process your refund request."
      );
    } finally {
      setRefundLoading(false);
    }
  };

  const getProductImage = (item: any) => {
    return (
      item?.images?.[0]?.url ||
      item?.image ||
      "/placeholder.png"
    );
  };

  // Loading / unavailable order state
  if (!data) {
    return (
      <div className="min-h-screen bg-[#f8faff] px-4 py-16">
        <div className="mx-auto max-w-lg rounded-2xl border border-slate-100 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-[#0a2e5c]">
            <FiPackage size={30} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-[#0a2e5c]">
            Order details unavailable
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            We couldn't find this order. Please check your order history
            and try again.
          </p>

          <Link href="/user/orders">
            <button className="mt-6 rounded-xl bg-[#0a2e5c] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#123e75]">
              Back to My Orders
            </button>
          </Link>
        </div>
      </div>
    );
  }

  const statusStyle = getStatusStyle(data.status);

  const subtotal = (data.cart || []).reduce(
    (total: number, item: any) =>
      total +
      Number(item.discountPrice || 0) * Number(item.qty || 1),
    0
  );

  return (
    <div className="min-h-screen bg-[#f8faff] px-3 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Breadcrumb */}
        <div className="mb-5 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-400">
          <Link href="/" className="transition hover:text-[#ff5a1f]">
            Home
          </Link>
          <span>/</span>
          <Link
            href="/user/orders"
            className="transition hover:text-[#ff5a1f]"
          >
            My Orders
          </Link>
          <span>/</span>
          <span className="text-[#0a2e5c]">Order Details</span>
        </div>

        {/* Header */}
        <div className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c]">
                <FiShoppingBag size={24} />
              </div>

              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-[#0a2e5c] sm:text-3xl">
                  Order Details
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Review your order and track its progress.
                </p>
              </div>
            </div>
          </div>

          <Link href="/user/orders">
            <button className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#0a2e5c] shadow-sm transition hover:border-[#0a2e5c] hover:bg-blue-50">
              <FiArrowLeft size={16} />
              Back to Orders
            </button>
          </Link>
        </div>

        {/* Order Summary Banner */}
        <div className="mb-6 overflow-hidden rounded-2xl bg-[#0a2e5c] p-5 text-white shadow-sm sm:p-7">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div>
              <p className="text-sm font-medium text-blue-200">
                Order Reference
              </p>

              <h2 className="mt-2 break-all text-xl font-extrabold sm:text-2xl">
                #{data._id?.toUpperCase()}
                {/* #{data._id?.slice(0, 12).toUpperCase()} */}
              </h2>

              <p className="mt-2 text-xs text-blue-200">
                Placed on{" "}
                {data.createdAt
                  ? new Date(data.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })
                  : "Date unavailable"}
              </p>
            </div>

            <div className="flex flex-col items-start gap-2 md:items-end">
              <span className="text-xs font-medium text-blue-200">
                Current Order Status
              </span>

              <span
                className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold"
                style={{
                  backgroundColor: statusStyle.background,
                  color: statusStyle.color,
                }}
              >
                {statusStyle.icon}
                {data.status || "Processing"}
              </span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">

          {/* Left Column */}
          <div className="space-y-6 lg:col-span-2">

            {/* Ordered Products */}
            <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
                <div>
                  <h3 className="text-lg font-bold text-[#0a2e5c]">
                    Ordered Products
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {data.cart?.length || 0} products in this order
                  </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#ff5a1f]">
                  <FiPackage size={21} />
                </div>
              </div>

              <div className="divide-y divide-slate-100 px-4 sm:px-6">
                {data.cart?.map((item: any, index: number) => (
                  <div
                    key={item._id || index}
                    className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center"
                  >
                    {/* Product Image */}
                    <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-[#f8faff]">
                      <img
                        src={getProductImage(item)}
                        alt={item.name || "Product"}
                        className="h-full w-full object-contain p-2"
                      />
                    </div>

                    {/* Product Details */}
                    <div className="min-w-0 flex-1">
                      <h4 className="line-clamp-2 text-sm font-bold text-[#0a2e5c] sm:text-base">
                        {item.name}
                      </h4>

                      <p className="mt-2 text-sm text-slate-500">
                        Price:{" "}
                        <span className="font-semibold text-slate-700">
                          {formatPrice(item.discountPrice)}
                        </span>
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Quantity: {item.qty}
                      </p>

                      <p className="mt-2 text-sm font-bold text-[#0a2e5c]">
                        Subtotal:{" "}
                        {formatPrice(
                          Number(item.discountPrice || 0) *
                            Number(item.qty || 1)
                        )}
                      </p>
                    </div>

                    {/* Review Button */}
                    <div className="shrink-0">
                      {!item.isReviewed &&
                      data.status === "Delivered" ? (
                        <button
                          onClick={() => openReviewModal(item)}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-50 px-4 py-3 text-xs font-bold text-[#ff5a1f] transition hover:bg-[#ff5a1f] hover:text-white"
                        >
                          <FiStar size={15} />
                          Write a Review
                        </button>
                      ) : item.isReviewed ? (
                        <span className="inline-flex items-center gap-2 rounded-xl bg-green-50 px-3 py-2 text-xs font-semibold text-green-700">
                          <FiCheckCircle size={15} />
                          Reviewed
                        </span>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Address */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c]">
                  <FiMapPin size={20} />
                </div>

                <div>
                  <h3 className="font-bold text-[#0a2e5c]">
                    Shipping Address
                  </h3>
                  <p className="text-xs text-slate-400">
                    Your delivery destination
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-[#f8faff] p-4">
                <p className="font-bold text-slate-800">
                  {data.user?.name || user?.name || "Customer"}
                </p>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {[
                    data.shippingAddress?.address1,
                    data.shippingAddress?.address2,
                    data.shippingAddress?.city,
                    data.shippingAddress?.state,
                    data.shippingAddress?.zipCode,
                    data.shippingAddress?.country,
                  ]
                    .filter(Boolean)
                    .join(", ") || "Address unavailable"}
                </p>

                {data.user?.phoneNumber && (
                  <p className="mt-3 text-sm font-medium text-slate-600">
                    Phone: {data.user.phoneNumber}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6 lg:sticky lg:top-5">

            {/* Payment and Order Summary */}
            <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="border-b border-slate-100 p-5">
                <h3 className="text-lg font-bold text-[#0a2e5c]">
                  Order Summary
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Payment and pricing details
                </p>
              </div>

              <div className="space-y-4 p-5">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Items</span>
                  <span className="font-semibold text-slate-700">
                    {data.cart?.length || 0}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="font-semibold text-slate-700">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Order Total</span>
                  <span className="font-semibold text-slate-700">
                    {formatPrice(data.totalPrice)}
                  </span>
                </div>

                <div className="border-t border-dashed border-slate-200 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0a2e5c]">
                      Total Paid / Due
                    </span>

                    <span className="text-xl font-extrabold text-[#0a2e5c]">
                      {formatPrice(data.totalPrice)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment Status */}
              <div className="border-t border-slate-100 bg-[#f8faff] p-5">
                <div className="mb-3 flex items-center gap-2">
                  <FiCreditCard className="text-[#0a2e5c]" size={19} />
                  <h4 className="font-bold text-[#0a2e5c]">
                    Payment Information
                  </h4>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-slate-500">
                    Payment Status
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      data.paymentInfo?.status
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    {data.paymentInfo?.status || "Not Paid"}
                  </span>
                </div>
              </div>
            </div>

            {/* Refund Request */}
            {data.status === "Delivered" && (
              <div className="rounded-2xl border border-orange-100 bg-orange-50/70 p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#ff5a1f]">
                    <FiRefreshCw size={19} />
                  </div>

                  <div>
                    <h4 className="font-bold text-[#0a2e5c]">
                      Need a Refund?
                    </h4>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      If you have an issue with your order, you can submit
                      a refund request.
                    </p>
                  </div>
                </div>

                <button
                  onClick={refundHandler}
                  disabled={refundLoading}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff5a1f] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#e94b16] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {refundLoading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Processing...
                    </>
                  ) : (
                    <>
                      Request Refund
                      <FiArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Support */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c]">
                  <FiShield size={20} />
                </div>

                <div>
                  <h4 className="font-bold text-[#0a2e5c]">
                    Shopping with confidence
                  </h4>
                  <p className="mt-1 text-xs text-slate-500">
                    Your order information is available here.
                  </p>
                </div>
              </div>

              <Link href="/">
                <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-bold text-[#0a2e5c] transition hover:border-[#0a2e5c] hover:bg-blue-50">
                  Continue Shopping
                  <FiArrowRight size={16} />
                </button>
              </Link>
            </div>
          </div>
        </div>

        {/* Review Modal */}
        {open && selectedItem && (
          <div
            className="fixed inset-0 z-[100000] flex items-center justify-center bg-slate-950/60 px-3 py-5 backdrop-blur-sm"
            onClick={closeReviewModal}
          >
            <div
              className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-7">
                <div>
                  <h2 className="text-xl font-extrabold text-[#0a2e5c]">
                    Write a Review
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Share your experience with this product.
                  </p>
                </div>

                <button
                  onClick={closeReviewModal}
                  disabled={reviewLoading}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-red-50 hover:text-red-500"
                >
                  <FiX size={19} />
                </button>
              </div>

              <div className="p-5 sm:p-7">
                {/* Selected Product */}
                <div className="flex items-center gap-4 rounded-xl border border-slate-100 bg-[#f8faff] p-3">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-white">
                    <img
                      src={getProductImage(selectedItem)}
                      alt={selectedItem.name || "Product"}
                      className="h-full w-full object-contain p-2"
                    />
                  </div>

                  <div className="min-w-0">
                    <h3 className="line-clamp-2 text-sm font-bold text-[#0a2e5c]">
                      {selectedItem.name}
                    </h3>

                    <p className="mt-2 text-sm font-semibold text-slate-600">
                      {formatPrice(selectedItem.discountPrice)}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Quantity: {selectedItem.qty}
                    </p>
                  </div>
                </div>

                {/* Rating */}
                <div className="mt-7">
                  <label className="text-sm font-bold text-[#0a2e5c]">
                    Your Rating <span className="text-red-500">*</span>
                  </label>

                  <div className="mt-3 flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setRating(star)}
                        className="transition hover:scale-110"
                        aria-label={`Rate ${star} out of 5 stars`}
                      >
                        {rating >= star ? (
                          <AiFillStar
                            size={32}
                            color="#f6ba00"
                          />
                        ) : (
                          <AiOutlineStar
                            size={32}
                            color="#cbd5e1"
                          />
                        )}
                      </button>
                    ))}

                    <span className="ml-2 text-xs font-semibold text-slate-500">
                      {rating ? `${rating}/5` : "Select a rating"}
                    </span>
                  </div>
                </div>

                {/* Comment */}
                <div className="mt-7">
                  <label className="text-sm font-bold text-[#0a2e5c]">
                    Your Review
                    <span className="ml-1 font-normal text-slate-400">
                      (Optional)
                    </span>
                  </label>

                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell other customers what you think about this product..."
                    rows={5}
                    className="mt-3 w-full resize-none rounded-xl border border-slate-200 bg-[#f8faff] p-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#0a2e5c] focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Submit */}
                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <button
                    onClick={closeReviewModal}
                    disabled={reviewLoading}
                    className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={reviewHandler}
                    disabled={reviewLoading || rating === 0}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#0a2e5c] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#123e75] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {reviewLoading ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        Submit Review
                        <FiArrowRight size={16} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Custom Refund Confirmation Modal */}
      {refundModalOpen && (
        <div
          className="fixed inset-0 z-[100000] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget)
              setRefundModalOpen(false);
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="refund-modal-title"
            aria-describedby="refund-modal-description"
            className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            <div className="flex items-start gap-4 border-b border-slate-100 p-5 sm:p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
                <FiRefreshCw size={24} />
              </div>
              <div className="min-w-0">
                <h2 id="refund-modal-title" className="text-lg font-extrabold text-slate-900">
                  Request a refund?
                </h2>
                <p id="refund-modal-description" className="mt-1 text-sm leading-6 text-slate-500">
                  Are you sure you want to request a refund for this order?
                  Once submitted, our team will review your request and get
                  back to you.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close refund confirmation"
                onClick={() => setRefundModalOpen(false)}
                className="ml-auto rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <FiX size={18} />
              </button>
            </div>

            <div className="flex flex-col-reverse gap-3 p-5 sm:flex-row sm:justify-end sm:p-6">
              <button
                type="button"
                onClick={() => setRefundModalOpen(false)}
                disabled={refundLoading}
                className="min-h-11 rounded-xl border border-slate-200 px-5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmRefund}
                disabled={refundLoading}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 text-sm font-bold text-white transition hover:bg-orange-700 disabled:cursor-wait disabled:opacity-60"
              >
                {refundLoading ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                ) : (
                  <>
                    <FiArrowRight size={16} />
                    OK
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDetails;
