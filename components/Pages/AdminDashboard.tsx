"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Link from "@/lib/router-compat";
import {
  AiOutlineArrowUp,
  AiOutlineDollar,
  AiOutlineShoppingCart,
  AiOutlineShop,
  AiOutlineUser,
} from "react-icons/ai";
import {
  FiActivity,
  FiArrowUpRight,
  FiBox,
  FiCalendar,
  FiPackage,
  FiRefreshCw,
  FiUsers,
} from "react-icons/fi";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getAllEvents } from "@/redux/actions/event";
import { getAllOrdersOfAdmin } from "@/redux/actions/order";
import { getAllProducts } from "@/redux/actions/product";
import { getAllSellers } from "@/redux/actions/sellers";
import { getAllUsers } from "@/redux/actions/user";
import Loader from "@components/Layout/Loader";

type Period = "7d" | "30d" | "90d" | "12m" | "all" | "custom";

type Range = { start: Date; end: Date };

type Order = {
  _id: string;
  totalPrice?: number;
  status?: string;
  createdAt?: string;
  user?: { _id?: string; id?: string; name?: string };
  cart?: Array<{
    _id?: string;
    productId?: string;
    name?: string;
    productName?: string;
    qty?: number;
    price?: number;
    discountPrice?: number;
    shopId?: string;
    shop?: { _id?: string; name?: string };
  }>;
};

const COMMISSION_RATE = 0.1;
const NAVY = "#0b2d5c";
const BLUE = "#2778f5";
const ORANGE = "#ff8a16";
const GREEN = "#10b981";
const PINK = "#f43f78";
const PURPLE = "#8b5cf6";
const STATUS_COLORS: Record<string, string> = {
  delivered: GREEN,
  "refund success": PINK,
  processing: BLUE,
  shipping: BLUE,
  "on the way": BLUE,
  "transferred to delivery partner": PURPLE,
  received: PURPLE,
  shipped: PURPLE,
  pending: ORANGE,
  "processing refund": ORANGE,
  cancelled: "#ef4444",
  canceled: "#ef4444",
  failed: "#ef4444",
  refunded: PINK,
};

const money = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);

const shortMoney = (value: number) => {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(value >= 10_000 ? 0 : 1)}K`;
  return `$${Math.round(value)}`;
};

const safeDate = (value?: string | Date | null) => {
  if (!value) return null;
  const date = value instanceof Date ? new Date(value) : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

type OrderItem = NonNullable<Order["cart"]>[number];

const getOrderItems = (order: Order): OrderItem[] =>
  Array.isArray(order.cart) ? order.cart : [];

const getItemTotal = (item: OrderItem) =>
  Math.max(0, Number(item.discountPrice ?? item.price) || 0) *
  Math.max(0, Number(item.qty) || 0);

const getOrderTotal = (order: Order) => {
  const rawTotal = order.totalPrice as unknown;
  const total = Number(rawTotal);

  if (
    rawTotal !== null &&
    rawTotal !== undefined &&
    rawTotal !== "" &&
    Number.isFinite(total)
  ) {
    return total;
  }

  // Fall back to the cart for older records that do not have a stored total.
  return getOrderItems(order).reduce(
    (sum, item) => sum + getItemTotal(item),
    0
  );
};

const getOrderCount = (order: Order) =>
  getOrderItems(order).reduce(
    (total, item) => total + Math.max(0, Number(item.qty) || 0),
    0
  );

const localDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const dateInputValue = (date: Date) => {
  const day = localDay(date);
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
};

const dateFromInput = (value: string, endOfDay = false) => {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (endOfDay) date.setHours(23, 59, 59, 999);
  return date;
};

const getPresetRange = (period: Exclude<Period, "all" | "custom">): Range => {
  const end = new Date();
  const start = localDay(end);

  if (period === "12m") {
    start.setDate(1);
    start.setMonth(start.getMonth() - 11);
  } else {
    const days = period === "7d" ? 7 : period === "30d" ? 30 : 90;
    start.setDate(start.getDate() - (days - 1));
  }

  return { start, end };
};

const getPreviousRange = (range: Range): Range => {
  const duration = range.end.getTime() - range.start.getTime() + 1;
  const end = new Date(range.start.getTime() - 1);
  return { start: new Date(end.getTime() - duration + 1), end };
};

const formatRangeDate = (date: Date) => date.toLocaleDateString("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const inRange = (value: unknown, range: Range) => {
  const date = safeDate(value as string | Date | null | undefined);
  return Boolean(date && date >= range.start && date <= range.end);
};

const normalizeStatus = (status: unknown) =>
  String(status ?? "").trim().toLowerCase();

const statusColor = (status: unknown) =>
  STATUS_COLORS[normalizeStatus(status)] ?? "#94a3b8";

const percentChange = (current: number, previous: number) => {
  if (!previous) return current ? 100 : 0;
  return ((current - previous) / previous) * 100;
};

const formatChange = (change: number) =>
  `${change > 0 ? "+" : ""}${change.toFixed(1)}%`;

const Sparkline = ({ values, color }: { values: number[]; color: string }) => {
  const width = 140;
  const height = 34;
  const pad = 3;
  const max = values.reduce(
    (highest, value) => Math.max(highest, Number.isFinite(value) ? value : 0),
    1
  );
  const min = values.reduce(
    (lowest, value) => Math.min(lowest, Number.isFinite(value) ? value : 0),
    0
  );
  const spread = max - min || 1;
  const points = values.map((value, index) => {
    const x = values.length > 1 ? pad + (index * (width - pad * 2)) / (values.length - 1) : width / 2;
    const y = height - pad - ((value - min) / spread) * (height - pad * 2);
    return `${x},${y}`;
  });

  return (
    <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="h-9 w-full overflow-visible">
      <polyline
        points={points.join(" ")}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

const AdminDashboard = () => {
  const dispatch: any = useDispatch();
  const { adminOrders, adminOrderLoading } = useSelector((state: any) => state.order ?? {});
  const { sellers } = useSelector((state: any) => state.seller ?? {});
  const { allProducts } = useSelector((state: any) => state.products ?? {});
  const { allEvents } = useSelector((state: any) => state.events ?? {});
  const { users } = useSelector((state: any) => state.user ?? {});

  const [period, setPeriod] = useState<Period>("30d");
  const initialRange = getPresetRange("30d");
  const [customStart, setCustomStart] = useState(dateInputValue(initialRange.start));
  const [customEnd, setCustomEnd] = useState(dateInputValue(initialRange.end));
  const [customRange, setCustomRange] = useState<Range | null>(null);
  const [rangeError, setRangeError] = useState("");

  useEffect(() => {
    dispatch(getAllOrdersOfAdmin());
    dispatch(getAllSellers());
    dispatch(getAllProducts());
    dispatch(getAllEvents());
    dispatch(getAllUsers());
  }, [dispatch]);

  const orders: Order[] = Array.isArray(adminOrders) ? adminOrders : [];
  const sellerList: any[] = Array.isArray(sellers) ? sellers : [];
  const productList: any[] = Array.isArray(allProducts) ? allProducts : [];
  const eventList: any[] = Array.isArray(allEvents) ? allEvents : [];
  const customerList: any[] = Array.isArray(users) ? users : [];

  const allTimeStart = useMemo(() => {
    const dates = [
      ...orders.map((item) => safeDate(item.createdAt)),
      ...sellerList.map((item) => safeDate(item.createdAt)),
      ...productList.map((item) => safeDate(item.createdAt)),
      ...eventList.map((item) => safeDate(item.createdAt)),
      ...customerList.map((item) => safeDate(item.createdAt)),
    ].filter((date): date is Date => Boolean(date));

    if (!dates.length) return localDay(new Date());

    const earliest = dates.reduce((oldest, date) =>
      date.getTime() < oldest.getTime() ? date : oldest
    );
    return localDay(earliest);
  }, [orders, sellerList, productList, eventList, customerList]);

  const ranges = useMemo(() => {
    if (period === "all") {
      const current = { start: allTimeStart, end: new Date() };
      return { current, previous: { start: allTimeStart, end: new Date(allTimeStart.getTime() - 1) } };
    }
    if (period === "custom" && customRange) {
      return { current: customRange, previous: getPreviousRange(customRange) };
    }
    const current = getPresetRange(period === "custom" ? "30d" : period);
    return { current, previous: getPreviousRange(current) };
  }, [period, customRange, allTimeStart]);

  const applyCustomRange = () => {
    if (!customStart || !customEnd) {
      setRangeError("Choose both a start date and an end date.");
      return;
    }
    if (customStart > customEnd) {
      setRangeError("Start date must be on or before the end date.");
      return;
    }
    setCustomRange({
      start: dateFromInput(customStart),
      end: dateFromInput(customEnd, true),
    });
    setRangeError("");
    setPeriod("custom");
  };

  const selectPreset = (value: Period) => {
    setRangeError("");
    if (value === "all") {
      setCustomStart(dateInputValue(allTimeStart));
      setCustomEnd(dateInputValue(new Date()));
    } else if (value !== "custom") {
      const range = getPresetRange(value);
      setCustomStart(dateInputValue(range.start));
      setCustomEnd(dateInputValue(range.end));
    }
    setPeriod(value);
  };

  const currentOrders = useMemo(
    () => orders.filter((order) => inRange(order.createdAt, ranges.current)),
    [orders, ranges.current]
  );
  const previousOrders = useMemo(
    () => orders.filter((order) => inRange(order.createdAt, ranges.previous)),
    [orders, ranges.previous]
  );

  const makeBuckets = (range: Range) => {
    const daysInRange = Math.max(1, Math.ceil((localDay(range.end).getTime() - localDay(range.start).getTime()) / 86_400_000) + 1);
    const step = period === "12m" || daysInRange > 365
      ? "month"
      : period === "90d" || daysInRange > 31
        ? "week"
        : "day";
    const buckets: any[] = [];
    const start = localDay(range.start);
    const end = localDay(range.end);
    // Monthly buckets must start on the 1st. Anchoring them to the range's
    // day-of-month can skip short months (for example Jan 31 -> Mar 2) and
    // can leave out a partial final month.
    const cursor =
      step === "month"
        ? new Date(start.getFullYear(), start.getMonth(), 1)
        : start;

    while (cursor <= end) {
      const date = new Date(cursor);
      const label = step === "month"
        ? date.toLocaleDateString("en-US", { month: "short", ...(daysInRange > 365 ? { year: "2-digit" as const } : {}) })
        : date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      buckets.push({
        key: step === "month"
          ? `${date.getFullYear()}-${date.getMonth()}`
          : step === "week"
            ? `week-${Math.floor((localDay(date).getTime() - localDay(range.start).getTime()) / (7 * 86_400_000))}`
            : `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`,
        label,
        date,
        sales: 0,
        orders: 0,
        items: 0,
        delivered: 0,
        platformEarnings: 0,
        sellerEarnings: 0,
        activeSellerIds: new Set<string>(),
        newCustomerIds: new Set<string>(),
        returningCustomerIds: new Set<string>(),
        newProducts: 0,
      });

      if (step === "month") cursor.setMonth(cursor.getMonth() + 1);
      else cursor.setDate(cursor.getDate() + (step === "week" ? 7 : 1));
    }

    const getKey = (date: Date) => {
      if (step === "month") return `${date.getFullYear()}-${date.getMonth()}`;
      if (step === "week") {
        const days = Math.floor((localDay(date).getTime() - localDay(range.start).getTime()) / 86_400_000);
        return `week-${Math.floor(days / 7)}`;
      }
      return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    };

    return { buckets, getKey };
  };

  const chartData = useMemo(() => {
    const { buckets, getKey } = makeBuckets(ranges.current);
    const bucketLookup = new Map(buckets.map((bucket) => [bucket.key, bucket]));
    const customerById = new Map(
      customerList.map((customer) => [String(customer._id ?? customer.id), customer])
    );

    currentOrders.forEach((order) => {
      const date = safeDate(order.createdAt);
      if (!date) return;
      const bucket = bucketLookup.get(getKey(date));
      if (!bucket) return;

      const sales = getOrderTotal(order);
      bucket.sales += sales;
      bucket.orders += 1;
      bucket.items += getOrderCount(order);
      bucket.platformEarnings += sales * COMMISSION_RATE;
      bucket.sellerEarnings += sales * (1 - COMMISSION_RATE);
      if (normalizeStatus(order.status) === "delivered") bucket.delivered += 1;

      getOrderItems(order).forEach((item) => {
        const shopId = item.shopId ?? item.shop?._id;
        if (shopId) bucket.activeSellerIds.add(String(shopId));
      });

      const userId = String(order.user?._id ?? order.user?.id ?? "");
      if (userId) {
        const customer = customerById.get(userId);
        const registeredAt = safeDate(customer?.createdAt);
        if (registeredAt && getKey(registeredAt) === bucket.key) bucket.newCustomerIds.add(userId);
        else bucket.returningCustomerIds.add(userId);
      }
    });

    customerList.forEach((customer) => {
      const createdAt = safeDate(customer.createdAt);
      if (!createdAt || !inRange(createdAt, ranges.current)) return;
      const bucket = bucketLookup.get(getKey(createdAt));
      if (bucket) bucket.newCustomerIds.add(String(customer._id ?? customer.id));
    });

    const getProductBucket = (date: Date) => bucketLookup.get(getKey(date));
    productList.forEach((product) => {
      const createdAt = safeDate(product.createdAt);
      if (!createdAt || !inRange(createdAt, ranges.current)) return;
      const bucket = getProductBucket(createdAt);
      if (bucket) bucket.newProducts += 1;
    });

    return buckets.map((bucket) => ({
      ...bucket,
      sales: Number(bucket.sales.toFixed(2)),
      platformEarnings: Number(bucket.platformEarnings.toFixed(2)),
      sellerEarnings: Number(bucket.sellerEarnings.toFixed(2)),
      activeSellers: bucket.activeSellerIds.size,
      newCustomers: bucket.newCustomerIds.size,
      returningCustomers: bucket.returningCustomerIds.size,
      activeSellerIds: undefined,
      newCustomerIds: undefined,
      returningCustomerIds: undefined,
      newProducts: bucket.newProducts,
    }));
  }, [currentOrders, customerList, productList, ranges.current, period]);

  const previousSummary = useMemo(() => {
    const totalSales = previousOrders.reduce((sum, order) => sum + getOrderTotal(order), 0);
    const activeSellerIds = new Set<string>();
    previousOrders.forEach((order) => getOrderItems(order).forEach((item) => {
      const shopId = item.shopId ?? item.shop?._id;
      if (shopId) activeSellerIds.add(String(shopId));
    }));
    return {
      totalSales,
      earnings: totalSales * COMMISSION_RATE,
      orders: previousOrders.length,
      activeSellers: activeSellerIds.size,
      newCustomers: customerList.filter((customer) => inRange(customer.createdAt, ranges.previous)).length,
      newProducts: productList.filter((product) => inRange(product.createdAt, ranges.previous)).length,
    };
  }, [previousOrders, customerList, productList, ranges.previous]);

  const currentSales = currentOrders.reduce((sum, order) => sum + getOrderTotal(order), 0);
  const currentItems = currentOrders.reduce((sum, order) => sum + getOrderCount(order), 0);
  const currentSellerIds = new Set<string>();
  currentOrders.forEach((order) => getOrderItems(order).forEach((item) => {
    const shopId = item.shopId ?? item.shop?._id;
    if (shopId) currentSellerIds.add(String(shopId));
  }));

  const currentNewCustomers = customerList.filter((customer) => inRange(customer.createdAt, ranges.current)).length;
  const currentNewProducts = productList.filter((product) => inRange(product.createdAt, ranges.current)).length;
  const deliveredCount = currentOrders.filter((order) => normalizeStatus(order.status) === "delivered").length;
  const completionRate = currentOrders.length ? (deliveredCount / currentOrders.length) * 100 : 0;
  const averageOrderValue = currentOrders.length ? currentSales / currentOrders.length : 0;
  const activeEvents = eventList.filter((event) => {
    const start = safeDate(event.start_Date);
    const finish = safeDate(event.Finish_Date);
    const status = normalizeStatus(event.status ?? "Running");
    const now = new Date();
    return status !== "cancelled" && start && finish && start <= now && finish >= now;
  }).length;

  const statusData = useMemo(() => {
    // Group case-insensitively so "Delivered" and "delivered" are one slice.
    const counts = new Map<string, { name: string; value: number }>();
    currentOrders.forEach((order) => {
      const name = String(order.status ?? "").trim() || "Unknown";
      const key = name.toLowerCase();
      const entry = counts.get(key) ?? { name, value: 0 };
      entry.value += 1;
      counts.set(key, entry);
    });
    return Array.from(counts.values())
      .map(({ name, value }) => ({ name, value, color: statusColor(name) }))
      .sort((a, b) => b.value - a.value);
  }, [currentOrders]);

  const revenueData = chartData.map((bucket) => ({
    ...bucket,
    platformEarnings: Number(bucket.platformEarnings || 0),
    sellerEarnings: Number(bucket.sellerEarnings || 0),
  }));

  const sellerPerformance = useMemo(() => {
    const salesByShop = new Map<string, number>();
    currentOrders.forEach((order) => {
      getOrderItems(order).forEach((item) => {
        const shopId = String(item.shopId ?? item.shop?._id ?? "");
        if (!shopId) return;
        salesByShop.set(
          shopId,
          (salesByShop.get(shopId) ?? 0) + getItemTotal(item)
        );
      });
    });

    const sellersById = new Map(sellerList.map((seller) => [String(seller._id), seller]));
    return Array.from(salesByShop.entries())
      .map(([shopId, sales]) => ({
        name: sellersById.get(shopId)?.name ?? "Seller",
        sales,
      }))
      .filter((seller) => seller.sales > 0)
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5);
  }, [currentOrders, sellerList]);

  const bestProducts = useMemo(() => {
    const productsById = new Map(productList.map((product) => [String(product._id), product]));
    const soldByProduct = new Map<string, { name: string; quantity: number }>();

    currentOrders.forEach((order) => {
      getOrderItems(order).forEach((item) => {
        const id = String(item._id ?? item.productId ?? item.name ?? item.productName ?? "unknown");
        const product = productsById.get(id);
        const name = item.name ?? item.productName ?? product?.name ?? "Product";
        const current = soldByProduct.get(id) ?? { name, quantity: 0 };
        current.quantity += Math.max(0, Number(item.qty) || 0);
        soldByProduct.set(id, current);
      });
    });

    return Array.from(soldByProduct.values())
      .filter((product) => product.quantity > 0)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5)
      .map((product) => ({ ...product, shortName: product.name.length > 14 ? `${product.name.slice(0, 12)}…` : product.name }));
  }, [currentOrders, productList]);

  const deltaFor = (current: number, previous: number) =>
    period === "all" ? 0 : percentChange(current, previous);

  const stats = [
    {
      title: "Total sales",
      value: money(currentSales),
      change: deltaFor(currentSales, previousSummary.totalSales),
      spark: chartData.map((bucket) => bucket.sales),
      color: BLUE,
      icon: AiOutlineShoppingCart,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "Platform earnings",
      value: money(currentSales * COMMISSION_RATE),
      change: deltaFor(currentSales * COMMISSION_RATE, previousSummary.earnings),
      spark: chartData.map((bucket) => bucket.platformEarnings),
      color: ORANGE,
      icon: AiOutlineDollar,
      iconBg: "bg-orange-50",
      iconColor: "text-orange-600",
    },
    {
      title: "Total orders",
      value: currentOrders.length.toLocaleString(),
      change: deltaFor(currentOrders.length, previousSummary.orders),
      spark: chartData.map((bucket) => bucket.orders),
      color: PURPLE,
      icon: AiOutlineShoppingCart,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-600",
    },
    {
      title: "Active sellers",
      value: currentSellerIds.size.toLocaleString(),
      change: deltaFor(currentSellerIds.size, previousSummary.activeSellers),
      spark: chartData.map((bucket) => bucket.activeSellers),
      color: GREEN,
      icon: AiOutlineShop,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
    },
    {
      title: "Total customers",
      value: customerList.length.toLocaleString(),
      change: deltaFor(currentNewCustomers, previousSummary.newCustomers),
      spark: chartData.map((bucket) => bucket.newCustomers),
      color: PINK,
      icon: AiOutlineUser,
      iconBg: "bg-pink-50",
      iconColor: "text-pink-600",
    },
    {
      title: "Total products",
      value: productList.length.toLocaleString(),
      change: deltaFor(currentNewProducts, previousSummary.newProducts),
      spark: chartData.map((bucket) => bucket.newProducts),
      color: BLUE,
      icon: FiBox,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
  ];

  const bottomStats = [
    {
      label: "Order completion",
      value: `${completionRate.toFixed(1)}%`,
      change: deltaFor(completionRate, previousOrders.length
        ? (previousOrders.filter((order) => normalizeStatus(order.status) === "delivered").length / previousOrders.length) * 100
        : 0),
      icon: FiActivity,
      color: GREEN,
      tint: "bg-emerald-50 text-emerald-600",
      spark: chartData.map((bucket) => bucket.orders ? (bucket.delivered / bucket.orders) * 100 : 0),
    },
    {
      label: "Average order value",
      value: money(averageOrderValue),
      change: deltaFor(averageOrderValue, previousOrders.length
        ? previousSummary.totalSales / previousOrders.length
        : 0),
      icon: AiOutlineDollar,
      color: PINK,
      tint: "bg-pink-50 text-pink-600",
      spark: chartData.map((bucket) => bucket.orders ? bucket.sales / bucket.orders : 0),
    },
    {
      label: "Items sold",
      value: currentItems.toLocaleString(),
      change: deltaFor(currentItems, previousOrders.reduce((sum, order) => sum + getOrderCount(order), 0)),
      icon: FiPackage,
      color: PURPLE,
      tint: "bg-violet-50 text-violet-600",
      spark: chartData.map((bucket) => bucket.items),
    },
    {
      label: "Active events",
      value: activeEvents.toLocaleString(),
      change: 0,
      icon: FiCalendar,
      color: ORANGE,
      tint: "bg-orange-50 text-orange-600",
      spark: chartData.map(() => activeEvents),
    },
  ];

  const periodLabels: Record<Period, string> = {
    "7d": "Last 7 days",
    "30d": "Last 30 days",
    "90d": "Last 90 days",
    "12m": "Last 12 months",
    all: "All Time",
    custom: customRange
      ? `${formatRangeDate(customRange.start)} – ${formatRangeDate(customRange.end)}`
      : "Custom date range",
  };

  const periodDescription =
    period === "custom"
      ? periodLabels[period]
      : periodLabels[period].toLowerCase();

  if (adminOrderLoading && !orders.length) return <Loader />;

  return (
    <main className="min-w-0 w-full bg-[#f3f7fd] p-4 sm:p-6 xl:p-8">
      <div className="mx-auto max-w-[1800px] space-y-6">
        <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#ff7417]">
              Pshop administration
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#0b2d5c] sm:text-3xl">
              Dashboard Overview
            </h1>
            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Here’s what’s happening with your marketplace today.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-white p-1.5 shadow-sm" role="group" aria-label="Dashboard date range">
              {([
                ["7d", "7D"],
                ["30d", "30D"],
                ["90d", "90D"],
                ["12m", "12M"],
                ["all", "All Time"],
              ] as [Period, string][]).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={period === value}
                  onClick={() => selectPreset(value)}
                  className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition sm:px-3 ${period === value ? "bg-[#0b2d5c] text-white shadow-sm" : "text-slate-500 hover:bg-blue-50 hover:text-[#0b2d5c]"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="inline-flex items-center gap-2 rounded-xl border border-blue-100 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 shadow-sm">
              <FiCalendar className="text-[#246fe8]" />
              {periodLabels[period]}
            </span>
            <button
              type="button"
              onClick={() => {
                dispatch(getAllOrdersOfAdmin());
                dispatch(getAllSellers());
                dispatch(getAllProducts());
                dispatch(getAllEvents());
                dispatch(getAllUsers());
              }}
              aria-label="Refresh dashboard data"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-white text-[#0b2d5c] shadow-sm transition hover:border-orange-200 hover:text-[#ff7417]"
            >
              <FiRefreshCw size={16} />
            </button>
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border border-blue-100 bg-white p-3 shadow-sm sm:flex-row sm:flex-wrap sm:items-end" aria-label="Custom date range filter">
          <div>
            <label htmlFor="dashboard-range-start" className="mb-1 block text-xs font-semibold text-slate-500">Start date</label>
            <input
              id="dashboard-range-start"
              type="date"
              value={customStart}
              max={customEnd || dateInputValue(new Date())}
              onChange={(event) => setCustomStart(event.target.value)}
              className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <div>
            <label htmlFor="dashboard-range-end" className="mb-1 block text-xs font-semibold text-slate-500">End date</label>
            <input
              id="dashboard-range-end"
              type="date"
              value={customEnd}
              min={customStart || undefined}
              max={dateInputValue(new Date())}
              onChange={(event) => setCustomEnd(event.target.value)}
              className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <button
            type="button"
            onClick={applyCustomRange}
            className={`inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-semibold transition ${period === "custom" ? "bg-[#0b2d5c] text-white" : "bg-orange-500 text-white hover:bg-orange-600"}`}
          >
            Apply range
          </button>
          <p className="text-xs text-slate-500 sm:ml-auto sm:pb-2">
            {period === "all" ? "Showing all available records" : `Showing ${formatRangeDate(ranges.current.start)} – ${formatRangeDate(ranges.current.end)}`}
          </p>
          {rangeError && <p role="alert" className="w-full text-xs font-medium text-red-600">{rangeError}</p>}
          {!currentOrders.length && orders.length > 0 && period !== "all" && (
            <p className="w-full text-xs font-medium text-amber-600">
              No orders in this period. Choose All Time to see all {orders.length.toLocaleString()} recorded orders.
            </p>
          )}
        </section>

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6" aria-label="Marketplace statistics">
          {stats.map((stat) => {
            const Icon = stat.icon;
            const positive = stat.change >= 0;
            return (
              <article key={stat.title} className="min-w-0 rounded-2xl border border-white bg-white p-4 shadow-[0_5px_20px_rgba(20,56,103,0.05)] transition hover:-translate-y-0.5 hover:shadow-md sm:p-4">
                <div className="flex items-center gap-3">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${stat.iconBg} ${stat.iconColor}`}>
                    <Icon size={22} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-slate-500">{stat.title}</p>
                    <p className="mt-1 truncate text-lg font-extrabold tracking-tight text-[#0b2d5c]">{stat.value}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-1.5 text-[11px]">
                  <span className={`inline-flex items-center gap-0.5 font-bold ${positive ? "text-emerald-600" : "text-rose-600"}`}>
                    <AiOutlineArrowUp className={!positive ? "rotate-180" : ""} />
                    {formatChange(stat.change)}
                  </span>
                  <span className="truncate text-slate-400">{period === "all" ? "all time" : "vs previous period"}</span>
                </div>
                <div className="mt-2">
                  <Sparkline values={stat.spark.length ? stat.spark : [0]} color={stat.color} />
                </div>
              </article>
            );
          })}
        </section>

        <section className="grid grid-cols-1 gap-4 2xl:grid-cols-12">
          <article className="min-w-0 rounded-2xl border border-white bg-white p-4 shadow-[0_5px_20px_rgba(20,56,103,0.05)] sm:p-5 2xl:col-span-5">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><FiActivity size={20} /></span>
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-bold text-[#0b2d5c]">Sales &amp; Orders Overview</h2>
                  <p className="mt-1 truncate text-xs text-slate-400">Sales value and order count for {periodDescription}.</p>
                </div>
              </div>
              <Link href="/admin-orders" aria-label="View all orders" className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"><FiArrowUpRight size={18} /></Link>
            </div>

            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 8, right: 0, left: -14, bottom: 0 }}>
                  <CartesianGrid stroke="#e9eff8" strokeDasharray="4 4" vertical={false} />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#8c9bb2", fontSize: 10 }} minTickGap={period === "30d" ? 22 : 12} />
                  <YAxis yAxisId="sales" axisLine={false} tickLine={false} tick={{ fill: "#8c9bb2", fontSize: 10 }} tickFormatter={shortMoney} width={48} />
                  <YAxis yAxisId="orders" orientation="right" axisLine={false} tickLine={false} tick={{ fill: "#8c9bb2", fontSize: 10 }} allowDecimals={false} width={30} />
                  <Tooltip formatter={(value: number | undefined, name: string) => [name === "Sales ($)" ? money(Number(value ?? 0)) : Number(value ?? 0), name]} contentStyle={{ borderRadius: 12, border: "1px solid #e2eaf5", boxShadow: "0 8px 24px rgba(20,56,103,.08)" }} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: "#64748b" }} />
                  <Bar yAxisId="orders" dataKey="orders" name="Orders" fill={ORANGE} radius={[4, 4, 0, 0]} maxBarSize={17} />
                  <Line yAxisId="sales" type="monotone" dataKey="sales" name="Sales ($)" stroke={BLUE} strokeWidth={2.8} dot={false} activeDot={{ r: 5 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="min-w-0 rounded-2xl border border-white bg-white p-4 shadow-[0_5px_20px_rgba(20,56,103,0.05)] sm:p-5 2xl:col-span-4">
            <div className="mb-3 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><FiUsers size={20} /></span>
              <div>
                <h2 className="text-sm font-bold text-[#0b2d5c]">Order Status</h2>
                <p className="mt-1 text-xs text-slate-400">Distribution by current order status.</p>
              </div>
            </div>

            {statusData.length ? (
              <div className="grid min-h-[280px] grid-cols-1 items-center gap-2 sm:grid-cols-[minmax(170px,0.9fr)_minmax(120px,1.1fr)]">
                <div className="relative h-[250px] min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={62} outerRadius={94} paddingAngle={2} stroke="#fff" strokeWidth={2}>
                        {statusData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                      </Pie>
                      <Tooltip formatter={(value: number | undefined) => [Number(value ?? 0), "Orders"]} contentStyle={{ borderRadius: 12, border: "1px solid #e2eaf5" }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-extrabold text-[#0b2d5c]">{currentOrders.length.toLocaleString()}</span>
                    <span className="mt-0.5 text-[11px] text-slate-400">Total orders</span>
                  </div>
                </div>
                <div className="space-y-3">
                  {statusData.map((status) => {
                    const share = currentOrders.length ? (status.value / currentOrders.length) * 100 : 0;
                    return (
                      <div key={status.name} className="flex items-center gap-2 text-xs">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: status.color }} />
                        <span className="min-w-0 flex-1 truncate capitalize text-slate-600">{status.name}</span>
                        <span className="font-bold text-[#0b2d5c]">{status.value.toLocaleString()}</span>
                        <span className="w-11 text-right text-slate-400">{share.toFixed(1)}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex h-[280px] items-center justify-center text-center text-sm text-slate-400">No orders recorded in this period.</div>
            )}
          </article>

          <article className="min-w-0 rounded-2xl border border-white bg-white p-4 shadow-[0_5px_20px_rgba(20,56,103,0.05)] sm:p-5 2xl:col-span-3">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600"><AiOutlineDollar size={21} /></span>
              <div>
                <h2 className="text-sm font-bold text-[#0b2d5c]">Revenue Breakdown</h2>
                <p className="mt-1 text-xs text-slate-400">Sales split by marketplace earnings.</p>
              </div>
            </div>

            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={revenueData} margin={{ top: 8, right: 0, left: -14, bottom: 0 }}>
                  <CartesianGrid stroke="#e9eff8" strokeDasharray="4 4" vertical={false} />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#8c9bb2", fontSize: 9 }} minTickGap={period === "30d" ? 22 : 12} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#8c9bb2", fontSize: 9 }} tickFormatter={shortMoney} width={45} />
                  <Tooltip formatter={(value: number | undefined, name: string) => [money(Number(value ?? 0)), name]} contentStyle={{ borderRadius: 12, border: "1px solid #e2eaf5" }} />
                  <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 9, color: "#64748b" }} />
                  <Bar dataKey="sellerEarnings" name="Seller earnings" stackId="earnings" fill={BLUE} maxBarSize={22} />
                  <Bar dataKey="platformEarnings" name="Platform (10%)" stackId="earnings" fill={ORANGE} radius={[4, 4, 0, 0]} maxBarSize={22} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </article>
        </section>

        <section className="grid grid-cols-1 gap-4 2xl:grid-cols-3">
          <article className="min-w-0 rounded-2xl border border-white bg-white p-4 shadow-[0_5px_20px_rgba(20,56,103,0.05)] sm:p-5">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600"><AiOutlineShop size={21} /></span>
              <div>
                <h2 className="text-sm font-bold text-[#0b2d5c]">Top Performing Sellers</h2>
                <p className="mt-1 text-xs text-slate-400">Highest item sales in this period.</p>
              </div>
            </div>
            {sellerPerformance.length ? (
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sellerPerformance} margin={{ top: 15, right: 0, left: -15, bottom: 4 }}>
                    <CartesianGrid stroke="#e9eff8" strokeDasharray="4 4" vertical={false} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 9 }} interval={0} tickFormatter={(name: string) => name.length > 11 ? `${name.slice(0, 10)}…` : name} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 9 }} tickFormatter={shortMoney} width={45} />
                    <Tooltip formatter={(value: number | undefined) => [money(Number(value ?? 0)), "Item sales"]} contentStyle={{ borderRadius: 12, border: "1px solid #e2eaf5" }} />
                    <Bar dataKey="sales" name="Item sales" fill={BLUE} radius={[5, 5, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : <EmptyChart text="Seller sales will appear when orders are placed." />}
          </article>

          <article className="min-w-0 rounded-2xl border border-white bg-white p-4 shadow-[0_5px_20px_rgba(20,56,103,0.05)] sm:p-5">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><FiPackage size={20} /></span>
              <div>
                <h2 className="text-sm font-bold text-[#0b2d5c]">Best Selling Products</h2>
                <p className="mt-1 text-xs text-slate-400">Top products by quantity sold.</p>
              </div>
            </div>
            {bestProducts.length ? (
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bestProducts} margin={{ top: 15, right: 0, left: -15, bottom: 4 }}>
                    <CartesianGrid stroke="#e9eff8" strokeDasharray="4 4" vertical={false} />
                    <XAxis dataKey="shortName" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 9 }} interval={0} />
                    <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 9 }} width={30} />
                    <Tooltip formatter={(value: number | undefined) => [Number(value ?? 0), "Units sold"]} contentStyle={{ borderRadius: 12, border: "1px solid #e2eaf5" }} />
                    <Bar dataKey="quantity" name="Units sold" fill={ORANGE} radius={[5, 5, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : <EmptyChart text="Product rankings will appear when orders include item details." />}
          </article>

          <article className="min-w-0 rounded-2xl border border-white bg-white p-4 shadow-[0_5px_20px_rgba(20,56,103,0.05)] sm:p-5">
            <div className="mb-2 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-50 text-pink-600"><FiUsers size={20} /></span>
              <div>
                <h2 className="text-sm font-bold text-[#0b2d5c]">Customer Growth</h2>
                <p className="mt-1 text-xs text-slate-400">New accounts and returning buyers.</p>
              </div>
            </div>
            <div className="mb-1 flex flex-wrap gap-x-4 gap-y-1 pl-1 text-[10px] text-slate-500">
              <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-blue-500" />New customers</span>
              <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-orange-400" />Returning buyers</span>
            </div>
            <div className="h-[235px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 0, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="newCustomersFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={BLUE} stopOpacity={0.22} /><stop offset="100%" stopColor={BLUE} stopOpacity={0.01} /></linearGradient>
                    <linearGradient id="returningCustomersFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={ORANGE} stopOpacity={0.18} /><stop offset="100%" stopColor={ORANGE} stopOpacity={0.01} /></linearGradient>
                  </defs>
                  <CartesianGrid stroke="#e9eff8" strokeDasharray="4 4" vertical={false} />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 9 }} minTickGap={period === "30d" ? 20 : 10} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 9 }} width={30} />
                  <Tooltip formatter={(value: number | undefined, name: string) => [Number(value ?? 0), name]} contentStyle={{ borderRadius: 12, border: "1px solid #e2eaf5" }} />
                  <Area type="monotone" dataKey="newCustomers" name="New customers" stroke={BLUE} strokeWidth={2.5} fill="url(#newCustomersFill)" />
                  <Area type="monotone" dataKey="returningCustomers" name="Returning buyers" stroke={ORANGE} strokeWidth={2.5} fill="url(#returningCustomersFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-end justify-between border-t border-slate-100 pt-3">
              <div>
                <p className="text-[10px] text-slate-400">Registered customers</p>
                <p className="text-xl font-extrabold text-[#0b2d5c]">{customerList.length.toLocaleString()}</p>
              </div>
              <Link href="/admin-users" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-orange-600">View customers <FiArrowUpRight /></Link>
            </div>
          </article>
        </section>

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4" aria-label="Additional marketplace statistics">
          {bottomStats.map((stat) => {
            const Icon = stat.icon;
            const positive = stat.change >= 0;
            return (
              <article key={stat.label} className="flex min-w-0 items-center gap-3 rounded-2xl border border-white bg-white p-4 shadow-[0_5px_20px_rgba(20,56,103,0.05)]">
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${stat.tint}`}><Icon size={21} /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] text-slate-500">{stat.label}</p>
                  <p className="mt-1 truncate text-lg font-extrabold text-[#0b2d5c]">{stat.value}</p>
                  <p className={`mt-0.5 text-[10px] font-semibold ${positive ? "text-emerald-600" : "text-rose-600"}`}>
                    {positive && period !== "all" && <AiOutlineArrowUp className="mr-0.5 inline" />}{period === "all" ? "All time" : `${formatChange(stat.change)} vs previous`}
                  </p>
                </div>
                <div className="w-20 shrink-0 self-end"><Sparkline values={stat.spark.length ? stat.spark : [0]} color={stat.color} /></div>
              </article>
            );
          })}
        </section>

        <footer className="flex flex-col gap-2 px-1 text-[11px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>Pshop Admin</span>
          <span>Sales and commission figures are calculated from recorded order data.</span>
        </footer>
      </div>
    </main>
  );
};

const EmptyChart = ({ text }: { text: string }) => (
  <div className="flex h-[260px] items-center justify-center px-4 text-center text-xs text-slate-400">{text}</div>
);

export default AdminDashboard;
