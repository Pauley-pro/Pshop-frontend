"use client";

import React, { useEffect, useMemo } from "react";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { useDispatch, useSelector } from "react-redux";
import { getAllOrdersOfAdmin } from "@/redux/actions/order";
import {
  FiShoppingBag,
  FiCheckCircle,
  FiClock,
  FiDollarSign,
  FiTrendingUp,
  FiEye,
} from "react-icons/fi";
import { Link } from "@/lib/router-compat";

const NAVY = "#0a2e5c";
const ORANGE = "#ff5a1f";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount || 0);

const formatDate = (date?: string) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const AdminDashboardOrders = () => {
  const dispatch: any = useDispatch();

  const { adminOrders, adminOrderLoading } = useSelector(
    (state: any) => state.order
  );

  useEffect(() => {
    dispatch(getAllOrdersOfAdmin());
  }, [dispatch]);

  const orders = useMemo(
    () => (Array.isArray(adminOrders) ? adminOrders : []),
    [adminOrders]
  );

  const orderStats = useMemo(() => {
    const delivered = orders.filter(
      (order: any) =>
        String(order.status || "").toLowerCase() === "delivered"
    ).length;

    const pending = orders.filter(
      (order: any) =>
        String(order.status || "").toLowerCase() === "pending"
    ).length;

    const totalValue = orders.reduce(
      (sum: number, order: any) => sum + (Number(order.totalPrice) || 0),
      0
    );

    return {
      total: orders.length,
      delivered,
      pending,
      totalValue,
    };
  }, [orders]);

  const rows = useMemo(
    () =>
      orders.map((order: any) => ({
        id: order._id,
        itemsQty: Array.isArray(order.cart)
          ? order.cart.reduce(
            (sum: number, item: any) => sum + (Number(item.qty) || 0),
            0
          )
          : 0,
        total: Number(order.totalPrice) || 0,
        status: order.status || "Unknown",
        createdAt: order.createdAt,
      })),
    [orders]
  );

  const columns: GridColDef[] = [
    {
      field: "serialNumber",
      headerName: "S/N",
      width: 75,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => {
        const paginationModel = params.api.state.pagination.paginationModel;
        const page = paginationModel.page;
        const pageSize = paginationModel.pageSize;

        return (
          <span className="font-semibold text-slate-500">
            {page * pageSize + params.api.getRowIndexRelativeToVisibleRows(params.id) + 1}
          </span>
        );
      },
    },
    {
      field: "id",
      headerName: "Order ID",
      minWidth: 285,
      flex: 1.5,
      renderCell: (params) => (
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c]">
            <FiShoppingBag size={17} />
          </div>
          <span
            className="break-all font-mono text-xs font-semibold text-[#0a2e5c] sm:text-sm"
            title={String(params.value)}
          >
            #{String(params.value).toUpperCase()}
          </span>
        </div>
      ),
    },
    {
      field: "status",
      headerName: "Order Status",
      minWidth: 150,
      flex: 0.9,
      renderCell: (params) => {
        const status = String(params.value || "Unknown");
        const normalizedStatus = status.toLowerCase();

        const statusClasses: Record<string, string> = {
          delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200",
          pending: "bg-amber-50 text-amber-700 ring-amber-200",
          processing: "bg-blue-50 text-blue-700 ring-blue-200",
          shipped: "bg-violet-50 text-violet-700 ring-violet-200",
          cancelled: "bg-red-50 text-red-700 ring-red-200",
          refunded: "bg-slate-100 text-slate-700 ring-slate-200",
        };

        const badgeClass =
          statusClasses[normalizedStatus] ||
          "bg-slate-100 text-slate-600 ring-slate-200";

        return (
          <span
            className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold capitalize ring-1 ring-inset ${badgeClass}`}
          >
            <span className="mr-2 h-1.5 w-1.5 rounded-full bg-current" />
            {status}
          </span>
        );
      },
    },
    {
      field: "itemsQty",
      headerName: "Items",
      type: "number",
      minWidth: 100,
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
      minWidth: 145,
      flex: 0.85,
      renderCell: (params) => (
        <span className="font-bold text-[#0a2e5c]">
          {formatCurrency(Number(params.value))}
        </span>
      ),
    },
    {
      field: "createdAt",
      headerName: "Order Date",
      minWidth: 145,
      flex: 0.9,
      renderCell: (params) => (
        <span className="text-sm text-slate-600">
          {formatDate(params.value)}
        </span>
      ),
    },
    {
      field: "actions",
      headerName: "ACTIONS",
      width: 90,
      minWidth: 90,
      maxWidth: 90,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => (
        <Link
          href={`/admin-orders/${params.row.id}`}
          aria-label={`View order ${params.row.id}`}
          title="View order details"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c] transition hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <FiEye size={18} />
        </Link>
      ),
    },
  ];

  const statCards = [
    {
      title: "Total Orders",
      value: orderStats.total.toLocaleString(),
      description: "All recorded orders",
      icon: FiShoppingBag,
      iconBg: "bg-blue-50",
      iconColor: "text-[#0a2e5c]",
      accent: "bg-[#0a2e5c]",
    },
    {
      title: "Delivered Orders",
      value: orderStats.delivered.toLocaleString(),
      description: "Successfully delivered",
      icon: FiCheckCircle,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      accent: "bg-emerald-500",
    },
    {
      title: "Pending Orders",
      value: orderStats.pending.toLocaleString(),
      description: "Awaiting completion",
      icon: FiClock,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      accent: "bg-amber-500",
    },
    {
      title: "Total Order Value",
      value: formatCurrency(orderStats.totalValue),
      description: "Combined order totals",
      icon: FiDollarSign,
      iconBg: "bg-orange-50",
      iconColor: "text-[#ff5a1f]",
      accent: "bg-[#ff5a1f]",
    },
  ];

  return (
    <main className="min-w-0 w-full flex-1 bg-[#f4f7fc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-[1600px]">
        {/* Page heading */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#ff5a1f]">
              <span className="h-2 w-2 rounded-full bg-[#ff5a1f]" />
              Pshop Administration
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-[#0a2e5c] sm:text-3xl">
              Order Management
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
              Monitor customer purchases, track fulfillment, and review your
              marketplace order activity.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-[#ff5a1f]">
              <FiTrendingUp size={19} />
            </span>
            <div>
              <p className="text-xs text-slate-500">Order records</p>
              <p className="text-sm font-bold text-[#0a2e5c]">
                {orderStats.total.toLocaleString()} orders
              </p>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <section
          aria-label="Order statistics"
          className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {statCards.map((stat) => {
            const Icon = stat.icon;

            return (
              <article
                key={stat.title}
                className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div
                  className={`absolute left-0 top-0 h-full w-1 ${stat.accent}`}
                />

                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {stat.title}
                    </p>

                    <h2 className="mt-3 break-words text-2xl font-extrabold tracking-tight text-[#0a2e5c] sm:text-3xl">
                      {stat.value}
                    </h2>
                  </div>

                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${stat.iconBg} ${stat.iconColor} transition-transform duration-300 group-hover:scale-110`}
                  >
                    <Icon size={23} />
                  </div>
                </div>

                <p className="mt-4 text-xs text-slate-400">
                  {stat.description}
                </p>
              </article>
            );
          })}
        </section>

        {/* Orders table */}
        <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
            <div>
              <h2 className="text-lg font-bold text-[#0a2e5c] sm:text-xl">
                All Orders
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Review and track every order placed on Pshop.
              </p>
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-blue-50 px-3 py-2 text-xs font-semibold text-[#0a2e5c]">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {orderStats.total} records available
            </div>
          </div>

          {adminOrderLoading ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center gap-3">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#ff5a1f]" />
              <p className="text-sm text-slate-500">Loading orders...</p>
            </div>
          ) : rows.length === 0 ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center px-6 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-[#0a2e5c]">
                <FiShoppingBag size={30} />
              </div>

              <h3 className="text-lg font-bold text-[#0a2e5c]">
                No orders yet
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                Orders will appear here as customers complete purchases on
                your marketplace.
              </p>
            </div>
          ) : (
            <div className="w-full">
              <DataGrid
                rows={rows}
                columns={columns}
                initialState={{
                  pagination: {
                    paginationModel: { pageSize: 10, page: 0 },
                  },
                }}
                pageSizeOptions={[5, 10, 25, 50]}
                disableRowSelectionOnClick
                autoHeight
                sx={{
                  border: 0,
                  color: "#334155",
                  fontSize: "13px",
                  "& .MuiDataGrid-columnHeaders": {
                    backgroundColor: "#f8fafc",
                    borderBottom: "1px solid #e8edf5",
                    minHeight: "56px !important",
                    maxHeight: "56px !important",
                  },
                  "& .MuiDataGrid-columnHeaderTitle": {
                    color: NAVY,
                    fontWeight: 700,
                    fontSize: "12px",
                  },
                  "& .MuiDataGrid-cell": {
                    borderBottom: "1px solid #f1f5f9",
                    outline: "none",
                  },
                  "& .MuiDataGrid-row": {
                    transition: "background-color 150ms ease",
                  },
                  "& .MuiDataGrid-row:hover": {
                    backgroundColor: "#f8faff",
                  },
                  "& .MuiDataGrid-row.Mui-selected": {
                    backgroundColor: "#eff6ff",
                  },
                  "& .MuiDataGrid-footerContainer": {
                    borderTop: "1px solid #e8edf5",
                    backgroundColor: "#fff",
                  },
                  "& .MuiTablePagination-root": {
                    color: "#64748b",
                    fontSize: "12px",
                  },
                  "& .MuiDataGrid-columnSeparator": {
                    color: "#e2e8f0",
                  },
                  "& .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus": {
                    outline: "none",
                  },
                }}
              />
            </div>
          )}
        </section>

        <footer className="py-6 text-center text-xs text-slate-400">
          Pshop Admin Panel · Order Management
        </footer>
      </div>
    </main>
  );
};

export default AdminDashboardOrders;
