
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import Button from "@mui/material/Button";
import Link from "@/lib/router-compat";

import {
  FiPackage,
  FiTruck,
  FiCheckCircle,
  FiClock,
  FiSearch,
  FiShoppingBag,
  FiArrowRight,
  FiRefreshCw,
  FiMapPin,
} from "react-icons/fi";

import { MdTrackChanges } from "react-icons/md";
import { getAllOrdersOfUser } from "@/redux/actions/order";

const BRAND = {
  navy: "#0a2e5c",
  orange: "#ff5a1f",
};

const TrackOrder = () => {
  const { user } = useSelector((state: any) => state.user);
  const { orders } = useSelector((state: any) => state.order);

  const dispatch: any = useDispatch();

  const [search, setSearch] = useState("");

  // Fetch customer orders
  useEffect(() => {
    if (user?._id) {
      dispatch(getAllOrdersOfUser(user._id));
    }
  }, [dispatch, user?._id]);

  const orderList = useMemo(() => orders || [], [orders]);

  // Order statistics
  const totalOrders = orderList.length;

  const deliveredOrders = orderList.filter(
    (order: any) => order.status?.toLowerCase() === "delivered"
  ).length;

  const shippedOrders = orderList.filter((order: any) => {
    const status = order.status?.toLowerCase();
    return status === "shipped" || status === "out for delivery";
  }).length;

  const processingOrders = orderList.filter((order: any) => {
    const status = order.status?.toLowerCase();

    return (
      status !== "delivered" &&
      status !== "shipped" &&
      status !== "out for delivery" &&
      status !== "cancelled" &&
      status !== "canceled" &&
      status !== "failed"
    );
  }).length;

  // Search orders
  const filteredOrders = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return orderList;

    return orderList.filter((order: any) => {
      return (
        order._id?.toLowerCase().includes(query) ||
        order.status?.toLowerCase().includes(query)
      );
    });
  }, [orderList, search]);

  // Status styling
  const getStatusStyle = (status: string) => {
    const normalized = status?.toLowerCase();

    if (normalized === "delivered") {
      return {
        background: "#dcfce7",
        color: "#15803d",
        dot: "#16a34a",
        icon: <FiCheckCircle size={14} />,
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
        icon: <FiTruck size={14} />,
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
        icon: <FiPackage size={14} />,
      };
    }

    if (normalized === "processing refund") {
      return {
        background: "#f3e8ff",
        color: "#7e22ce",
        dot: "#9333ea",
        icon: <FiRefreshCw size={14} />,
      };
    }

    return {
      background: "#fff3e8",
      color: "#c45b12",
      dot: "#f97316",
      icon: <FiClock size={14} />,
    };
  };

  // DataGrid rows
  const rows = useMemo(
    () =>
      filteredOrders.map((item: any) => ({
        id: item._id,
        itemsQty: item.cart?.length || 0,
        total: Number(item.totalPrice || 0),
        status: item.status || "Processing",
      })),
    [filteredOrders]
  );

  // Table columns
  const columns: GridColDef[] = [
    {
      field: "id",
      headerName: "ORDER ID",
      minWidth: 180,
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <div className="flex h-full items-center">
          <div>
            <p className="font-bold text-[#0a2e5c]">
              #{String(params.value).toUpperCase()}
            </p>
          </div>
        </div>
      ),
    },
    {
      field: "itemsQty",
      headerName: "ITEMS",
      minWidth: 100,
      flex: 0.6,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => (
        <div className="flex h-full items-center justify-center">
          <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#0a2e5c]">
            {params.value} {params.value === 1 ? "Item" : "Items"}
          </span>
        </div>
      ),
    },
    {
      field: "total",
      headerName: "ORDER TOTAL",
      minWidth: 140,
      flex: 0.8,
      renderCell: (params) => (
        <div className="flex h-full items-center">
          <span className="font-bold text-[#0a2e5c]">
            US$ {Number(params.value).toFixed(2)}
          </span>
        </div>
      ),
    },
    {
      field: "status",
      headerName: "ORDER STATUS",
      minWidth: 155,
      flex: 0.9,
      renderCell: (params) => {
        const style = getStatusStyle(params.value);

        return (
          <div className="flex h-full items-center">
            <span
              className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold"
              style={{
                backgroundColor: style.background,
                color: style.color,
              }}
            >
              {style.icon}
              {params.value}
            </span>
          </div>
        );
      },
    },
    {
      field: "actions",
      headerName: "ACTION",
      minWidth: 150,
      flex: 0.8,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <div className="flex h-full items-center">
          <Link href={`/user/track/order/${params.row.id}`}>
            <Button
              variant="outlined"
              endIcon={<FiArrowRight size={15} />}
              sx={{
                textTransform: "none",
                fontWeight: 700,
                fontSize: "12px",
                color: BRAND.navy,
                borderColor: "#dbe4f0",
                borderRadius: "9px",
                padding: "6px 12px",
                "&:hover": {
                  backgroundColor: BRAND.navy,
                  color: "#fff",
                  borderColor: BRAND.navy,
                },
              }}
            >
              Track Order
            </Button>
          </Link>
        </div>
      ),
    },
  ];

  // Summary cards
  const summaryCards = [
    {
      title: "Total Orders",
      value: totalOrders,
      description: "All your purchases",
      icon: <FiShoppingBag size={22} />,
      iconBg: "bg-blue-50",
      iconColor: "text-[#0a2e5c]",
    },
    {
      title: "Processing",
      value: processingOrders,
      description: "Orders being prepared",
      icon: <FiClock size={22} />,
      iconBg: "bg-orange-50",
      iconColor: "text-[#ff5a1f]",
    },
    {
      title: "Shipped",
      value: shippedOrders,
      description: "Orders on their way",
      icon: <FiTruck size={22} />,
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
    },
    {
      title: "Delivered",
      value: deliveredOrders,
      description: "Successfully delivered",
      icon: <FiCheckCircle size={22} />,
      iconBg: "bg-green-50",
      iconColor: "text-green-600",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f8faff] px-3 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
          <Link href="/" className="hover:text-[#ff5a1f]">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#0a2e5c]">Track Orders</span>
        </div>

        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c]">
              <MdTrackChanges size={27} />
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#0a2e5c] sm:text-3xl">
                Track Your Orders
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Follow your purchases and stay updated on delivery progress.
              </p>
            </div>
          </div>

          <Link href="/">
            <Button
              variant="contained"
              startIcon={<FiShoppingBag size={17} />}
              sx={{
                backgroundColor: BRAND.navy,
                textTransform: "none",
                fontWeight: 700,
                borderRadius: "10px",
                padding: "11px 18px",
                boxShadow: "none",
                "&:hover": {
                  backgroundColor: "#123e75",
                  boxShadow: "none",
                },
              }}
            >
              Continue Shopping
            </Button>
          </Link>
        </div>

        {/* Tracking Banner */}
        {/*
        <div className="relative overflow-hidden rounded-2xl bg-[#0a2e5c] p-6 text-white sm:p-8">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-blue-200">
              <FiMapPin size={17} />
              <span>Your shopping journey</span>
            </div>

            <h2 className="text-2xl font-extrabold leading-tight sm:text-3xl">
              Your Orders, <span className="text-[#ff8a5e]">Your Control.</span>
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100">
              Keep track of your purchases, check delivery statuses, and
              access detailed information about every order you place on Pshop.
            </p>
          </div>

          <div className="pointer-events-none absolute -right-8 -top-12 flex h-64 w-64 items-center justify-center rounded-full border-[25px] border-white/5 text-white/10">
            <FiTruck size={115} />
          </div>
        </div>
        */}

        {/* Summary Cards */}
        {/*
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {card.title}
                  </p>

                  <h3 className="mt-3 text-3xl font-extrabold text-[#0a2e5c]">
                    {card.value}
                  </h3>
                </div>

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.iconBg} ${card.iconColor}`}
                >
                  {card.icon}
                </div>
              </div>

              <p className="mt-3 text-xs text-slate-400">
                {card.description}
              </p>
            </div>
          ))}
        </div>
        */}

        {/* Orders Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

          {/* Table Header */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <h2 className="text-lg font-bold text-[#0a2e5c]">
                Order Tracking History
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                View and track all your orders.
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <FiSearch
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search order ID or status..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-[#f8faff] pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-[#0a2e5c] focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Empty State */}
          {totalOrders === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-20 text-center">
              <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-[#0a2e5c]">
                <FiPackage size={35} />
              </div>

              <h3 className="text-xl font-bold text-[#0a2e5c]">
                No orders to track
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                Once you place an order on Pshop, you can track its progress
                and delivery status right here.
              </p>

              <Link href="/">
                <Button
                  variant="contained"
                  sx={{
                    mt: 3,
                    backgroundColor: BRAND.orange,
                    borderRadius: "10px",
                    padding: "10px 22px",
                    fontWeight: 700,
                    textTransform: "none",
                    boxShadow: "none",
                    "&:hover": {
                      backgroundColor: "#e94b16",
                      boxShadow: "none",
                    },
                  }}
                >
                  Start Shopping
                  <FiArrowRight className="ml-2" size={17} />
                </Button>
              </Link>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <FiSearch className="mx-auto text-slate-300" size={32} />

              <h3 className="mt-3 font-bold text-[#0a2e5c]">
                No matching orders
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Try searching with a different order ID or status.
              </p>

              <button
                onClick={() => setSearch("")}
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#ff5a1f] hover:underline"
              >
                <FiRefreshCw size={14} />
                Clear Search
              </button>
            </div>
          ) : (
            <div className="w-full p-3 sm:p-5">
              <DataGrid
                rows={rows}
                columns={columns}
                initialState={{
                  pagination: {
                    paginationModel: { pageSize: 10, page: 0 },
                  },
                }}
                pageSizeOptions={[10, 20, 50]}
                disableRowSelectionOnClick
                autoHeight
                rowHeight={76}
                columnHeaderHeight={55}
                sx={{
                  border: "none",
                  color: "#334155",
                  fontSize: "13px",

                  "& .MuiDataGrid-columnHeaders": {
                    backgroundColor: "#f8faff",
                    borderBottom: "1px solid #e9eef5",
                    color: "#64748b",
                    fontSize: "11px",
                    fontWeight: 800,
                    letterSpacing: "0.04em",
                  },

                  "& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-cell:focus": {
                    outline: "none",
                  },

                  "& .MuiDataGrid-cell": {
                    borderBottom: "1px solid #f1f5f9",
                  },

                  "& .MuiDataGrid-row:hover": {
                    backgroundColor: "#f8faff",
                  },

                  "& .MuiDataGrid-footerContainer": {
                    borderTop: "1px solid #e9eef5",
                  },

                  "& .MuiTablePagination-root": {
                    color: "#64748b",
                    fontSize: "12px",
                  },

                  "& .MuiDataGrid-virtualScroller": {
                    overflowX: "auto",
                  },
                }}
              />
            </div>
          )}
        </div>

        {/* Bottom Support Section */}
        {totalOrders > 0 && (
          <div className="flex flex-col gap-3 rounded-2xl border border-orange-100 bg-orange-50/70 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#ff5a1f]">
                <FiTruck size={21} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#0a2e5c]">
                  Need help with a delivery?
                </h3>

                <p className="text-xs text-slate-500">
                  Open your order details to review its current status.
                </p>
              </div>
            </div>

            {/*
            <Link href="/user/orders">
              <span className="inline-flex cursor-pointer items-center gap-2 text-sm font-bold text-[#ff5a1f] hover:underline">
                View Order History
                <FiArrowRight size={16} />
              </span>
            </Link>
            */}
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackOrder;
