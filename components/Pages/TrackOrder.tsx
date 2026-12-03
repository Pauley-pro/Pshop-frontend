"use client";

import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "@/lib/router-compat";
import {
  FiArrowLeft,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiMapPin,
  FiPackage,
  FiTruck,
} from "react-icons/fi";
import { getAllOrdersOfUser } from "@/redux/actions/order";

const formatDate = (value: string | Date | undefined) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const TrackOrder = () => {
  const { orders = [], isLoading } = useSelector((state: any) => state.order ?? {});
  const { user } = useSelector((state: any) => state.user ?? {});
  const dispatch: any = useDispatch();
  const params = useParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  useEffect(() => {
    if (user?._id) dispatch(getAllOrdersOfUser(user._id));
  }, [dispatch, user?._id]);

  const data = useMemo(
    () => (Array.isArray(orders) ? orders.find((item: any) => item._id === id) : undefined),
    [orders, id]
  );

  if (!data) {
    return (
      <main className="min-h-[60vh] bg-[#f8faff] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#0a2e5c]">
            {isLoading ? <FiClock size={25} /> : <FiPackage size={25} />}
          </div>
          <h1 className="mt-5 text-2xl font-extrabold text-[#0a2e5c]">
            {isLoading ? "Loading your order" : "Order not found"}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            {isLoading
              ? "Please wait while we load your order and delivery details."
              : "We couldn't find this order in your account. Check your order history and try again."}
          </p>
          {!isLoading && (
            <Link
              href="/user/orders"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0a2e5c] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#123e75]"
            >
              <FiArrowLeft size={16} /> Back to My Orders
            </Link>
          )}
        </div>
      </main>
    );
  }

  const status = String(data.status || "Processing");
  const normalizedStatus = status.toLowerCase();
  const delivered = normalizedStatus === "delivered";
  const canceled = ["cancelled", "canceled", "failed"].includes(normalizedStatus);
  const storedHistory = Array.isArray(data.statusHistory)
    ? [...data.statusHistory].sort(
        (a: any, b: any) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
      )
    : [];
  const lastRecordedStatus = String(storedHistory[storedHistory.length - 1]?.status || "").toLowerCase();
  const recordedHistory = storedHistory.length === 0
    ? []
    : lastRecordedStatus === normalizedStatus
      ? storedHistory
      : [...storedHistory, { status, updatedAt: delivered ? data.deliveredAt : undefined }];
  const journey = recordedHistory.length > 0
    ? recordedHistory.map((event: any, index: number) => ({
        label: index === 0 && event.status?.toLowerCase() === "processing"
          ? "Order submitted"
          : event.status,
        date: formatDate(event.updatedAt),
      }))
    : [
        { label: "Order submitted", date: formatDate(data.createdAt) },
        ...(normalizedStatus === "processing" ? [] : [{ label: status, date: formatDate(data.deliveredAt) }]),
      ];
  const address = data.shippingAddress ?? {};
  const addressLines = [
    address.address1,
    address.address2,
    address.city,
    address.state,
    address.zipCode,
    address.country,
  ].filter(Boolean);
  const itemCount = (data.cart ?? []).reduce(
    (count: number, item: any) => count + Number(item.qty || 1),
    0
  );
  const formatPrice = (value: number | string) => `US$ ${Number(value || 0).toFixed(2)}`;

  return (
    <main className="min-h-screen bg-[#f8faff] px-3 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-400">
          <Link href="/" className="transition hover:text-[#ff5a1f]">Home</Link>
          <span>/</span>
          <Link href="/user/orders" className="transition hover:text-[#ff5a1f]">My Orders</Link>
          <span>/</span>
          <span className="text-[#0a2e5c]">Track order</span>
        </div>

        <section className={`overflow-hidden rounded-2xl border ${delivered ? "border-emerald-200" : canceled ? "border-rose-200" : "border-blue-200"} bg-white shadow-sm`}>
          <div className={`flex items-start gap-3 px-5 py-5 text-white sm:items-center sm:px-7 ${delivered ? "bg-emerald-700" : canceled ? "bg-rose-700" : "bg-[#0a2e5c]"}`}>
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15">
              {delivered ? <FiCheck size={22} /> : canceled ? <FiPackage size={20} /> : <FiTruck size={20} />}
            </span>
            <div>
              <p className="text-xl font-extrabold sm:text-2xl">
                {delivered && data.deliveredAt ? `Delivered on ${formatDate(data.deliveredAt)}` : status}
              </p>
              <p className="mt-1 text-sm text-white/80">
                {delivered ? "Your order has been delivered." : canceled ? "This order is no longer in transit." : "Here are the latest details for your order."}
              </p>
            </div>
          </div>

          <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1.5fr_1fr]">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Pshop order reference</p>
                  <p className="mt-1 break-all text-lg font-bold text-[#0a2e5c]">#{String(data._id).toUpperCase()}</p>
                  <p className="mt-1 text-sm text-slate-500">Placed {formatDate(data.createdAt) || "date unavailable"}</p>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-2 text-xs font-bold text-[#0a2e5c]">
                  <FiPackage size={15} /> {itemCount} {itemCount === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="py-5">
                <h2 className="text-lg font-extrabold text-[#0a2e5c]">Order journey</h2>
                <p className="mt-1 text-sm text-slate-500">Status updates recorded for this order.</p>

                {canceled ? (
                  <div className="mt-5 flex items-start gap-3 rounded-xl bg-rose-50 p-4 text-rose-800">
                    <FiPackage className="mt-0.5 shrink-0" />
                    <div>
                      <p className="font-bold">{status}</p>
                      <p className="mt-1 text-sm">This order did not proceed to delivery.</p>
                    </div>
                  </div>
                ) : (
                  <ol className="mt-5">
                    {journey.map((step: any, index: number) => {
                      const isCurrent = index === journey.length - 1;
                      const normalizedLabel = String(step.label).toLowerCase();
                      const StepIcon = normalizedLabel.includes("deliver")
                        ? FiCheckCircle
                        : normalizedLabel.includes("partner") || normalizedLabel.includes("shipping") || normalizedLabel.includes("shipped") || normalizedLabel.includes("on the way")
                          ? FiTruck
                          : normalizedLabel.includes("processing")
                            ? FiClock
                            : FiPackage;

                      return (
                        <li key={step.label} className="relative flex gap-4 pb-6 last:pb-0">
                          {index < journey.length - 1 && (
                            <span className="absolute left-[15px] top-8 h-[calc(100%-8px)] w-px bg-emerald-300" />
                          )}
                          <span className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${isCurrent ? "bg-emerald-100 text-emerald-700" : "bg-emerald-50 text-emerald-600"}`}>
                            <StepIcon size={16} />
                          </span>
                          <div className="min-w-0 pt-0.5">
                            <p className={`font-bold ${isCurrent ? "text-emerald-700" : "text-slate-700"}`}>
                              {step.label}
                              {isCurrent && <span className="ml-2 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">Current</span>}
                            </p>
                            {step.date ? (
                              <p className="mt-1 text-sm text-slate-500">{step.date}</p>
                            ) : null}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
                <p className="mt-5 text-xs text-slate-400">Times are shown in your local timezone. Detailed courier scans are not available for this order.</p>
              </div>
            </div>

            <aside className="space-y-5">
              <section className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:p-5">
                <div className="mb-4 flex items-center gap-2">
                  <FiMapPin className="text-[#0a2e5c]" />
                  <h2 className="font-extrabold text-[#0a2e5c]">Ship to</h2>
                </div>
                <p className="font-bold text-slate-800">{data.user?.name || user?.name || "Customer"}</p>
                <p className="mt-1 text-sm leading-6 text-slate-600">{addressLines.join(", ") || "Address unavailable"}</p>
                {data.user?.phoneNumber && <p className="mt-2 text-sm text-slate-500">{data.user.phoneNumber}</p>}
              </section>

              <section className="rounded-xl border border-slate-100 bg-white p-4 sm:p-5">
                <h2 className="font-extrabold text-[#0a2e5c]">Package info</h2>
                <p className="mt-1 text-sm text-slate-500">{(data.cart ?? []).length} product {(data.cart ?? []).length === 1 ? "type" : "types"} · {itemCount} total {itemCount === 1 ? "item" : "items"}</p>
                <div className="mt-4 divide-y divide-slate-100">
                  {(data.cart ?? []).map((item: any, index: number) => (
                    <div key={item._id || index} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
                        <img src={item.images?.[0]?.url || item.image || "/placeholder.png"} alt="" className="h-full w-full object-contain p-1" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-sm font-semibold text-slate-700">{item.name || "Product"}</p>
                        <p className="mt-1 text-xs text-slate-500">Qty {item.qty || 1} · {formatPrice(item.discountPrice)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-xl bg-[#0a2e5c] p-4 text-white sm:p-5">
                <h2 className="font-bold">Order total</h2>
                <p className="mt-1 text-2xl font-extrabold">{formatPrice(data.totalPrice)}</p>
                <p className="mt-2 text-xs text-blue-100">Payment: {data.paymentInfo?.status || data.paymentInfo?.type || "Recorded with order"}</p>
              </section>

              <Link href="/user/orders" className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-[#0a2e5c] transition hover:border-[#0a2e5c] hover:bg-blue-50">
                <FiArrowLeft size={16} /> Back to My Orders
              </Link>
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
};

export default TrackOrder;
