"use client";

import React, { useEffect, useMemo, useState } from "react";
import Button from "@mui/material/Button";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { useDispatch, useSelector } from "react-redux";
import Link from "@/lib/router-compat";

import { getAllOrdersOfShop } from "@/redux/actions/order";

import {
  AiOutlineShoppingCart,
} from "react-icons/ai";
import {
  FiSearch,
  FiShoppingBag,
  FiCheckCircle,
  FiClock,
  FiDollarSign,
  FiRefreshCw,
  FiEye,
} from "react-icons/fi";

interface ShopOrder {
  _id: string;
  status?: string;
  totalPrice?: number;
  cart?: Array<{
    qty?: number;
  }>;
  createdAt?: string;
}

const ShopAllOrders = () => {
  const dispatch: any = useDispatch();

  const { orders, isLoading } = useSelector(
    (state: any) => state.order ?? {}
  );

  const { seller } = useSelector(
    (state: any) => state.seller ?? {}
  );

  const [searchText, setSearchText] = useState("");

  const shopOrders: ShopOrder[] = Array.isArray(orders) ? orders : [];

  // Fetch orders once the seller ID is available.
  useEffect(() => {
    if (seller?._id) {
      dispatch(getAllOrdersOfShop(seller._id));
    }
  }, [dispatch, seller?._id]);

  // Order statistics.
  const totalOrders = shopOrders.length;

  const deliveredOrders = shopOrders.filter(
    (order) => order.status?.toLowerCase() === "delivered"
  ).length;

  const pendingOrders = shopOrders.filter((order) => {
    const status = order.status?.toLowerCase();

    return !["delivered", "cancelled", "refunded"].includes(status || "");
  }).length;

  const totalOrderValue = shopOrders.reduce(
    (total, order) => total + Number(order.totalPrice || 0),
    0
  );

  // Search by order ID or status.
  const filteredOrders = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    if (!query) return shopOrders;

    return shopOrders.filter(
      (order) =>
        order._id?.toLowerCase().includes(query) ||
        order.status?.toLowerCase().includes(query)
    );
  }, [shopOrders, searchText]);

  // Convert orders to DataGrid rows.
  const rows = useMemo(
    () =>
      filteredOrders.map((order, index) => ({
        id: order._id,
        serialNumber: index + 1,
        orderId: order._id,
        status: order.status || "Processing",
        itemsQty: (order.cart || []).reduce(
          (total, item) => total + Number(item.qty || 0),
          0
        ),
        total: Number(order.totalPrice || 0),
        createdAt: order.createdAt,
      })),
    [filteredOrders]
  );

  // Status badge styling.
  const getStatusStyle = (status: string) => {
    const normalized = status.toLowerCase();

    if (normalized === "delivered") {
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    }

    if (
      normalized === "cancelled" ||
      normalized === "refunded" ||
      normalized === "failed"
    ) {
      return "bg-red-50 text-red-700 ring-red-200";
    }

    if (normalized === "shipped") {
      return "bg-indigo-50 text-indigo-700 ring-indigo-200";
    }

    if (normalized === "processing") {
      return "bg-blue-50 text-blue-700 ring-blue-200";
    }

    return "bg-amber-50 text-amber-700 ring-amber-200";
  };

  const columns: GridColDef[] = [
    {
      field: "serialNumber",
      headerName: "S/N",
      width: 70,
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
      field: "orderId",
      headerName: "Order ID",
      minWidth: 300,
      flex: 1.5,
      renderCell: (params) => (
        <div className="flex h-full min-w-0 items-center gap-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c]">
            <FiShoppingBag size={17} />
          </div>

          <span
            title={String(params.value)}
            className="whitespace-nowrap font-mono text-xs font-semibold text-slate-600"
          >
            {String(params.value)}
          </span>
        </div>
      ),
    },
    {
      field: "status",
      headerName: "Order Status",
      minWidth: 145,
      flex: 0.9,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => {
        const status = String(params.value || "Processing");

        return (
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${getStatusStyle(
              status
            )}`}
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
      minWidth: 135,
      flex: 0.8,
      align: "right",
      headerAlign: "right",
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
      field: "createdAt",
      headerName: "Order Date",
      minWidth: 125,
      flex: 0.75,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => {
        if (!params.value) {
          return <span className="text-xs text-slate-400">—</span>;
        }

        const date = new Date(params.value);

        if (Number.isNaN(date.getTime())) {
          return <span className="text-xs text-slate-400">—</span>;
        }

        return (
          <span className="text-sm text-slate-500">
            {date.toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </span>
        );
      },
    },
    {
      field: "actions",
      headerName: "Action",
      width: 105,
      sortable: false,
      filterable: false,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => (
        <Link href={`/order/${params.row.id}`}>
          <Button
            variant="outlined"
            aria-label="View order details"
            title="View order details"
            sx={{
              minWidth: "38px",
              width: "38px",
              height: "36px",
              borderRadius: "10px",
              borderColor: "#dbe5f1",
              color: "#0a2e5c",
              "&:hover": {
                borderColor: "#0a2e5c",
                backgroundColor: "#eff6ff",
              },
            }}
          >
            <FiEye size={18} />
          </Button>
        </Link>
      ),
    },
  ];

  // Summary card.
  const StatCard = ({
    title,
    value,
    description,
    icon,
    iconClass,
  }: {
    title: string;
    value: string;
    description: string;
    icon: React.ReactNode;
    iconClass: string;
  }) => (
    <div className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>

          <h3 className="mt-3 break-words text-2xl font-extrabold tracking-tight text-[#0a2e5c] sm:text-3xl">
            {value}
          </h3>

          <p className="mt-2 text-xs leading-5 text-slate-400">
            {description}
          </p>
        </div>

        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 ${iconClass}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen min-w-0 bg-[#f5f7fb]">
      <div className="mx-auto w-full max-w-[1700px] space-y-6 p-4 sm:p-6 lg:p-8">
        {/* Page heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              Seller Workspace
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-[#0a2e5c] sm:text-3xl">
              Order Management
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Track customer orders, review payment totals, and monitor
              fulfilment progress for your shop.
            </p>
          </div>

          <Button
            onClick={() => {
              if (seller?._id) {
                dispatch(getAllOrdersOfShop(seller._id));
              }
            }}
            disabled={Boolean(isLoading) || !seller?._id}
            variant="outlined"
            startIcon={<FiRefreshCw />}
            sx={{
              alignSelf: "flex-start",
              borderRadius: "12px",
              borderColor: "#dbe5f1",
              color: "#0a2e5c",
              backgroundColor: "#fff",
              textTransform: "none",
              fontWeight: 700,
              padding: "10px 16px",
              "&:hover": {
                borderColor: "#0a2e5c",
                backgroundColor: "#f0f6ff",
              },
            }}
          >
            Refresh Orders
          </Button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
          <StatCard
            title="Total Orders"
            value={totalOrders.toLocaleString()}
            description="All orders available in your shop account."
            icon={<FiShoppingBag size={23} />}
            iconClass="bg-blue-50 text-blue-700"
          />

          <StatCard
            title="Delivered Orders"
            value={deliveredOrders.toLocaleString()}
            description="Orders currently marked as delivered."
            icon={<FiCheckCircle size={23} />}
            iconClass="bg-emerald-50 text-emerald-700"
          />

          <StatCard
            title="Pending Orders"
            value={pendingOrders.toLocaleString()}
            description="Orders not yet delivered, cancelled, or refunded."
            icon={<FiClock size={23} />}
            iconClass="bg-amber-50 text-amber-700"
          />

          <StatCard
            title="Total Order Value"
            value={`$${totalOrderValue.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`}
            description="Combined listed value of all retrieved orders."
            icon={<FiDollarSign size={23} />}
            iconClass="bg-violet-50 text-violet-700"
          />
        </div>

        {/* Orders table */}
        <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-extrabold text-[#0a2e5c] sm:text-xl">
                  All Orders
                </h2>

                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                  {filteredOrders.length}{" "}
                  {filteredOrders.length === 1 ? "order" : "orders"}
                </span>
              </div>

              <p className="mt-1.5 text-sm text-slate-500">
                View order status, quantities, totals, and order details.
              </p>
            </div>

            {/* Search */}
            <div className="relative w-full sm:max-w-sm">
              <FiSearch
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search order ID or status..."
                aria-label="Search orders by order ID or status"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
              />
            </div>
          </div>

          {/* Loading state */}
          {isLoading ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center gap-4">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-[#0a2e5c]" />
              <p className="text-sm font-medium text-slate-500">
                Loading your orders...
              </p>
            </div>
          ) : (
            <div className="w-full px-3 pb-4 sm:px-5 sm:pb-5">
              <DataGrid
                rows={rows}
                columns={columns}
                autoHeight
                disableRowSelectionOnClick
                pageSizeOptions={[10, 25, 50]}
                initialState={{
                  pagination: {
                    paginationModel: { pageSize: 10, page: 0 },
                  },
                }}
                slots={{
                  noRowsOverlay: () => (
                    <div className="flex h-full min-h-[190px] flex-col items-center justify-center px-4 text-center">
                      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#0a2e5c]">
                        <AiOutlineShoppingCart size={27} />
                      </div>

                      <h3 className="font-bold text-slate-700">
                        {searchText
                          ? "No matching orders"
                          : "No orders available"}
                      </h3>

                      <p className="mt-1 max-w-sm text-sm leading-6 text-slate-400">
                        {searchText
                          ? "Try another order ID or status."
                          : "Orders placed with your shop will appear here."}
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
                    display: "flex",
                    alignItems: "center",
                  },

                  "& .MuiDataGrid-row": {
                    minHeight: "68px !important",
                    maxHeight: "68px !important",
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
          )}

          {/* Table footer */}
          {!isLoading && (
            <div className="flex flex-col gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                Showing{" "}
                <span className="font-bold text-slate-700">
                  {filteredOrders.length}
                </span>{" "}
                of{" "}
                <span className="font-bold text-slate-700">
                  {totalOrders}
                </span>{" "}
                orders
              </p>

              <p className="text-xs text-slate-400">
                Pshop Seller Dashboard
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default ShopAllOrders;
