"use client";

import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import Button from "@mui/material/Button";

import {
  AiOutlineArrowRight,
  AiOutlineMoneyCollect,
} from "react-icons/ai";
import {
  FiPackage,
  FiShoppingBag,
  FiTrendingUp,
  FiArrowUpRight,
  FiPlus,
  FiExternalLink,
} from "react-icons/fi";
import { MdOutlineLocalOffer } from "react-icons/md";
import { HiOutlineReceiptRefund } from "react-icons/hi";

import Link from "@/lib/router-compat";
import { getAllOrdersOfShop } from "@/redux/actions/order";
import { getAllProductsShop } from "@/redux/actions/product";

interface Order {
  _id: string;
  status: string;
  cart?: Array<{ qty?: number }>;
  totalPrice?: number;
  createdAt?: string;
}

const ShopDashboard = () => {
  const dispatch: any = useDispatch();

  const { orders } = useSelector((state: any) => state.order ?? {});
  const { seller } = useSelector((state: any) => state.seller ?? {});
  const { products } = useSelector((state: any) => state.products ?? {});

  const sellerId = seller?._id;

  const shopOrders: Order[] = Array.isArray(orders) ? orders : [];
  const shopProducts = Array.isArray(products) ? products : [];

  useEffect(() => {
    if (!sellerId) return;

    dispatch(getAllOrdersOfShop(sellerId));
    dispatch(getAllProductsShop(sellerId));
  }, [dispatch, sellerId]);

  // Financial values
  const availableBalance = Number(seller?.availableBalance ?? 0);

  const formattedBalance = availableBalance.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  // Order statistics
  const totalOrders = shopOrders.length;

  const deliveredOrders = shopOrders.filter(
    (order) => order.status?.toLowerCase() === "delivered"
  ).length;

  const pendingOrders = shopOrders.filter(
    (order) => !["delivered", "cancelled"].includes(
      order.status?.toLowerCase() || ""
    )
  ).length;

  // Latest orders
  const latestOrders = useMemo(() => {
    return [...shopOrders]
      .sort((a, b) => {
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();

        return dateB - dateA;
      })
      .slice(0, 10);
  }, [shopOrders]);

  const rows = latestOrders.map((order, index) => ({
    id: order._id,
    serialNumber: index + 1,
    itemsQty: (order.cart || []).reduce(
      (total, item) => total + Number(item.qty || 0),
      0
    ),
    total: Number(order.totalPrice || 0),
    status: order.status || "Processing",
  }));

  const columns: GridColDef[] = [
    {
      field: "serialNumber",
      headerName: "S/N",
      width: 65,
      sortable: false,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => (
        <span className="font-semibold text-slate-400">
          {String(params.value).padStart(2, "0")}
        </span>
      ),
    },
    {
      field: "id",
      headerName: "Order ID",
      minWidth: 160,
      flex: 1,
      renderCell: (params) => (
        <span
          title={params.value}
          className="font-mono text-xs font-semibold text-slate-600"
        >
          {String(params.value).length > 19
            ? `${String(params.value).slice(0, 19)}...`
            : params.value}
        </span>
      ),
    },
    {
      field: "status",
      headerName: "Order Status",
      minWidth: 145,
      flex: 0.9,
      renderCell: (params) => {
        const status = String(params.value || "Processing");
        const normalized = status.toLowerCase();

        let badgeClass = "bg-amber-50 text-amber-700 ring-amber-200";

        if (normalized === "delivered") {
          badgeClass = "bg-emerald-50 text-emerald-700 ring-emerald-200";
        } else if (
          normalized === "cancelled" ||
          normalized === "failed" ||
          normalized === "refunded"
        ) {
          badgeClass = "bg-red-50 text-red-700 ring-red-200";
        } else if (
          normalized === "processing" ||
          normalized === "shipped"
        ) {
          badgeClass = "bg-blue-50 text-blue-700 ring-blue-200";
        }

        return (
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${badgeClass}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {status}
          </span>
        );
      },
    },
    {
      field: "itemsQty",
      headerName: "Items",
      minWidth: 90,
      flex: 0.55,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => (
        <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700">
          {params.value}
        </span>
      ),
    },
    {
      field: "total",
      headerName: "Order Total",
      minWidth: 130,
      flex: 0.8,
      renderCell: (params) => (
        <span className="font-bold text-[#0a2e5c]">
          US${" "}
          {Number(params.value).toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </span>
      ),
    },
    {
      field: "actions",
      headerName: "Action",
      minWidth: 105,
      sortable: false,
      filterable: false,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => (
        <Link href={`/dashboard/order/${params.row.id}`}>
          <Button
            variant="outlined"
            size="small"
            aria-label="View order details"
            sx={{
              minWidth: "38px",
              width: "38px",
              height: "36px",
              borderRadius: "10px",
              borderColor: "#dbe5f1",
              color: "#0a2e5c",
              "&:hover": {
                backgroundColor: "#eff6ff",
                borderColor: "#0a2e5c",
              },
            }}
          >
            <AiOutlineArrowRight size={19} />
          </Button>
        </Link>
      ),
    },
  ];

  // Reusable dashboard statistic card
  const StatCard = ({
    title,
    value,
    description,
    icon,
    iconClass,
    href,
    linkText,
  }: {
    title: string;
    value: string | number;
    description: string;
    icon: React.ReactNode;
    iconClass: string;
    href: string;
    linkText: string;
  }) => (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-6">
      <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-slate-50 transition-transform duration-500 group-hover:scale-150" />

      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-500">{title}</p>

            <h3 className="mt-3 break-words text-2xl font-extrabold tracking-tight text-[#0a2e5c] sm:text-3xl">
              {value}
            </h3>
          </div>

          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${iconClass}`}
          >
            {icon}
          </div>
        </div>

        <p className="mt-3 text-xs leading-5 text-slate-400">
          {description}
        </p>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <Link
            href={href}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#0a2e5c] transition-colors hover:text-blue-600"
          >
            {linkText}
            <FiArrowUpRight
              size={16}
              className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-w-0 bg-[#f5f7fb]">
      <div className="mx-auto w-full max-w-[1700px] space-y-7 p-4 sm:p-6 lg:p-8">
        {/* Welcome section */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0a2e5c] via-[#104078] to-[#1764a8] p-6 text-white shadow-lg shadow-blue-950/10 sm:p-8 lg:p-9">
          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border-[35px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-28 right-24 h-56 w-56 rounded-full bg-white/5" />

          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-100 backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Seller Workspace
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
                Welcome back{seller?.name ? `, ${seller.name}` : ""}!
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
                Here&apos;s an overview of your shop. Keep track of your
                products, manage orders, and monitor your available balance
                all in one place.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/dashboard-create-product">
                  <Button
                    variant="contained"
                    startIcon={<FiPlus size={17} />}
                    sx={{
                      borderRadius: "12px",
                      backgroundColor: "#fff",
                      color: "#0a2e5c",
                      textTransform: "none",
                      fontWeight: 800,
                      padding: "10px 17px",
                      boxShadow: "none",
                      "&:hover": {
                        backgroundColor: "#eff6ff",
                        boxShadow: "none",
                      },
                    }}
                  >
                    Add Product
                  </Button>
                </Link>

                <Link href="/dashboard-orders">
                  <Button
                    variant="outlined"
                    endIcon={<FiExternalLink size={15} />}
                    sx={{
                      borderRadius: "12px",
                      borderColor: "rgba(255,255,255,0.35)",
                      color: "#fff",
                      textTransform: "none",
                      fontWeight: 700,
                      padding: "10px 17px",
                      "&:hover": {
                        borderColor: "#fff",
                        backgroundColor: "rgba(255,255,255,0.08)",
                      },
                    }}
                  >
                    Manage Orders
                  </Button>
                </Link>
              </div>
            </div>

            <div className="relative min-w-0 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md sm:min-w-[230px] sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                  <AiOutlineMoneyCollect size={25} />
                </div>

                <div>
                  <p className="text-sm font-medium text-blue-100">
                    Available Balance
                  </p>
                  <p className="text-xs text-blue-200">
                    Seller account
                  </p>
                </div>
              </div>

              <h2 className="mt-5 break-words text-3xl font-extrabold tracking-tight sm:text-4xl">
                <span className="mr-1 text-xl font-semibold text-blue-200">
                  $
                </span>
                {formattedBalance}
              </h2>

              <p className="mt-2 text-xs leading-5 text-blue-100">
                Displayed balance from your seller account.
              </p>

              <Link
                href="/dashboard-withdraw-money"
                className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-white transition hover:text-blue-200"
              >
                Withdraw funds
                <FiArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        {/* Section title */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
              Performance
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-[#0a2e5c] sm:text-2xl">
              Shop Overview
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Your current store statistics at a glance.
            </p>
          </div>

          <Link
            href={sellerId ? `/shop/${sellerId}` : "/dashboard"}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-[#0a2e5c] transition hover:border-blue-200 hover:bg-blue-50 sm:self-auto"
          >
            View My Shop
            <FiExternalLink size={15} />
          </Link>
        </div>

        {/* Statistics cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
          <StatCard
            title="Available Balance"
            value={`$${formattedBalance}`}
            description="Funds currently available in your seller account."
            icon={<AiOutlineMoneyCollect size={24} />}
            iconClass="bg-blue-50 text-blue-700"
            href="/dashboard-withdraw-money"
            linkText="Withdraw Money"
          />

          <StatCard
            title="Total Orders"
            value={totalOrders.toLocaleString()}
            description={`${pendingOrders} orders are not yet completed or cancelled.`}
            icon={<FiShoppingBag size={23} />}
            iconClass="bg-violet-50 text-violet-700"
            href="/dashboard-orders"
            linkText="View All Orders"
          />

          <StatCard
            title="Total Products"
            value={shopProducts.length.toLocaleString()}
            description="Products associated with your shop."
            icon={<FiPackage size={23} />}
            iconClass="bg-emerald-50 text-emerald-700"
            href="/dashboard-products"
            linkText="Manage Products"
          />

          <StatCard
            title="Delivered Orders"
            value={deliveredOrders.toLocaleString()}
            description="Orders currently marked as delivered."
            icon={<FiTrendingUp size={23} />}
            iconClass="bg-amber-50 text-amber-700"
            href="/dashboard-orders"
            linkText="Review Orders"
          />
        </div>

        {/* Quick actions */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-extrabold text-[#0a2e5c]">
              Quick Actions
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Jump straight to the tools you use most.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                title: "Create Product",
                description: "Add a new item to your store.",
                href: "/dashboard-create-product",
                icon: FiPackage,
              },
              {
                title: "Manage Orders",
                description: "Review and process customer orders.",
                href: "/dashboard-orders",
                icon: FiShoppingBag,
              },
              {
                title: "Create Event",
                description: "Promote an offer or shop event.",
                href: "/dashboard-create-event",
                icon: MdOutlineLocalOffer,
              },
              {
                title: "Manage Refunds",
                description: "Review refund requests.",
                href: "/dashboard-refunds",
                icon: HiOutlineReceiptRefund,
              },
            ].map(({ title, description, href, icon: Icon }) => (
              <Link
                key={title}
                href={href}
                className="group flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md sm:p-5"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c] transition-colors group-hover:bg-[#0a2e5c] group-hover:text-white">
                  <Icon size={21} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-slate-800">
                    {title}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {description}
                  </p>
                </div>

                <FiArrowUpRight
                  size={18}
                  className="shrink-0 text-slate-400 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#0a2e5c]"
                />
              </Link>
            ))}
          </div>
        </section>

        {/* Latest orders */}
        <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-extrabold text-[#0a2e5c] sm:text-xl">
                  Latest Orders
                </h2>

                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                  {shopOrders.length} total
                </span>
              </div>

              <p className="mt-1.5 text-sm text-slate-500">
                A quick look at your most recent customer orders.
              </p>
            </div>

            <Link
              href="/dashboard-orders"
              className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-[#0a2e5c] transition hover:border-blue-200 hover:bg-blue-50 sm:self-auto"
            >
              View All Orders
              <AiOutlineArrowRight size={16} />
            </Link>
          </div>

          <div className="w-full px-3 pb-4 sm:px-5 sm:pb-5">
            <DataGrid
              rows={rows}
              columns={columns}
              autoHeight
              disableRowSelectionOnClick
              pageSizeOptions={[5, 10]}
              initialState={{
                pagination: {
                  paginationModel: { pageSize: 5, page: 0 },
                },
              }}
              slots={{
                noRowsOverlay: () => (
                  <div className="flex h-full min-h-[190px] flex-col items-center justify-center px-4 text-center">
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#0a2e5c]">
                      <FiShoppingBag size={26} />
                    </div>

                    <h3 className="font-bold text-slate-700">
                      No orders yet
                    </h3>

                    <p className="mt-1 max-w-sm text-sm leading-6 text-slate-400">
                      Customer orders will appear here when your shop starts
                      receiving them.
                    </p>
                  </div>
                ),
              }}
              sx={{
                border: "none",
                color: "#334155",
                minWidth: 0,

                "& .MuiDataGrid-columnHeaders": {
                  backgroundColor: "#f8fafc",
                  borderBottom: "1px solid #e8eef5",
                  borderRadius: "12px",
                  minHeight: "54px !important",
                  maxHeight: "54px !important",
                },

                "& .MuiDataGrid-columnHeaderTitle": {
                  color: "#64748b",
                  fontSize: "11px",
                  fontWeight: 800,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                },

                "& .MuiDataGrid-cell": {
                  borderBottom: "1px solid #f1f5f9",
                  outline: "none",
                  fontSize: "13px",
                },

                "& .MuiDataGrid-row": {
                  minHeight: "66px !important",
                  maxHeight: "66px !important",
                  transition: "background-color 0.2s ease",
                },

                "& .MuiDataGrid-row:hover": {
                  backgroundColor: "#f8fbff",
                },

                "& .MuiDataGrid-footerContainer": {
                  borderTop: "1px solid #e8eef5",
                  marginTop: "8px",
                },

                "& .MuiTablePagination-root": {
                  color: "#64748b",
                  fontSize: "12px",
                },

                "& .MuiDataGrid-cell:focus-within": {
                  outline: "none",
                },
              }}
            />
          </div>

          <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4">
            <p className="text-xs text-slate-500">
              Showing up to{" "}
              <span className="font-bold text-slate-700">
                {Math.min(shopOrders.length, 10)}
              </span>{" "}
              recent orders, sorted by order date when available.
            </p>
          </div>
        </section>

        {/* Bottom note */}
        <div className="flex flex-col items-start justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
          <div>
            <p className="text-sm font-bold text-[#0a2e5c]">
              Keep your shop up to date
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Check your orders regularly and keep your product information
              accurate.
            </p>
          </div>

          <Link
            href="/dashboard-products"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#0a2e5c] hover:text-blue-600"
          >
            Review Products
            <AiOutlineArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ShopDashboard;
