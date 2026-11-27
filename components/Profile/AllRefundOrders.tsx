
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import Link from "@/lib/router-compat";
import {
  FiRefreshCw,
  FiSearch,
  FiArrowRight,
  FiPackage,
  FiDollarSign,
  FiFileText,
  FiInbox,
  FiEye,
  FiLock,
} from "react-icons/fi";
import { getAllOrdersOfUser } from "@/redux/actions/order";

const AllRefundOrders = () => {
  const { user } = useSelector((state: any) => state.user);
  const { orders } = useSelector((state: any) => state.order);
  const dispatch: any = useDispatch();

  const [search, setSearch] = useState("");

  // Fetch user orders
  useEffect(() => {
    if (user?._id) {
      dispatch(getAllOrdersOfUser(user._id));
    }
  }, [dispatch, user?._id]);

  // Filter refund orders
  const eligibleOrders = useMemo(() => {
    return (orders || []).filter(
      (item: any) => item.status === "Processing refund"
    );
  }, [orders]);

  // Search orders
  const filteredOrders = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return eligibleOrders;

    return eligibleOrders.filter((item: any) => {
      return (
        item._id?.toLowerCase().includes(searchValue) ||
        item.status?.toLowerCase().includes(searchValue)
      );
    });
  }, [eligibleOrders, search]);

  // Summary calculations
  const totalRefundValue = eligibleOrders.reduce(
    (total: number, item: any) =>
      total + Number(item.totalPrice || 0),
    0
  );

  const totalItems = eligibleOrders.reduce(
    (total: number, item: any) =>
      total + (item.cart?.length || 0),
    0
  );

  // Table Columns
  const columns: GridColDef[] = [
    {
      field: "id",
      headerName: "ORDER ID",
      minWidth: 190,
      flex: 1.2,
      sortable: true,
      renderCell: (params: any) => (
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#0a2e5c]">
            <FiFileText size={16} />
          </div>

          <span className="text-sm font-bold text-[#0a2e5c]">
            #{String(params.value).slice(-10).toUpperCase()}
          </span>
        </div>
      ),
    },
    {
      field: "status",
      headerName: "REFUND STATUS",
      minWidth: 175,
      flex: 1,
      sortable: false,
      renderCell: (params: any) => (
        <span className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-2 text-xs font-bold text-[#e85a17]">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#ff5a1f]" />
          {params.value}
        </span>
      ),
    },
    {
      field: "itemsQty",
      headerName: "ITEMS",
      minWidth: 110,
      flex: 0.6,
      type: "number",
      align: "center",
      headerAlign: "center",
      renderCell: (params: any) => (
        <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-bold text-slate-600">
          {params.value}
        </span>
      ),
    },
    {
      field: "total",
      headerName: "ORDER TOTAL",
      minWidth: 145,
      flex: 0.8,
      sortable: true,
      renderCell: (params: any) => (
        <span className="text-sm font-extrabold text-[#0a2e5c]">
          {params.value}
        </span>
      ),
    },
    {
      field: "actions",
      headerName: "ACTION",
      minWidth: 125,
      flex: 0.7,
      sortable: false,
      filterable: false,
      renderCell: (params: any) => (
        <Link href={`/user/order/${params.row.id}`}>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg bg-[#0a2e5c] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#123f75]"
          >
            <FiEye size={15} />
            View
            <FiArrowRight size={14} />
          </button>
        </Link>
      ),
    },
  ];

  // Table Rows
  const rows = filteredOrders.map((item: any) => ({
    id: item._id,
    itemsQty: item.cart?.length || 0,
    total: `US$ ${Number(item.totalPrice || 0).toFixed(2)}`,
    status: item.status,
  }));

  return (
    <div className="w-full space-y-7 px-3 pb-10 sm:px-5">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-[#ff5a1f]">
            <FiRefreshCw size={24} />
          </div>

          <div>
            <h1 className="text-xl font-extrabold text-[#0a2e5c] sm:text-2xl">
              Refund Orders
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Track and manage your refund requests.
            </p>
          </div>
        </div>

        <span className="flex w-fit items-center gap-2 rounded-full bg-orange-50 px-4 py-2 text-xs font-bold text-[#e85a17]">
          <span className="h-2 w-2 rounded-full bg-[#ff5a1f]" />
          {eligibleOrders.length} Active Refund
          {eligibleOrders.length === 1 ? "" : "s"}
        </span>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

        {/* Total Refund Orders */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Refund Requests
              </p>

              <h2 className="mt-2 text-2xl font-extrabold text-[#0a2e5c]">
                {eligibleOrders.length}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Orders being refunded
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-[#ff5a1f]">
              <FiRefreshCw size={23} />
            </div>
          </div>
        </div>

        {/* Total Refund Value */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Order Value
              </p>

              <h2 className="mt-2 text-2xl font-extrabold text-[#0a2e5c]">
                US$ {totalRefundValue.toFixed(2)}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Value of refund orders
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c]">
              <FiDollarSign size={23} />
            </div>
          </div>
        </div>

        {/* Total Items */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:shadow-md sm:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Products Involved
              </p>

              <h2 className="mt-2 text-2xl font-extrabold text-[#0a2e5c]">
                {totalItems}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Items across refund orders
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <FiPackage size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Refund Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

        {/* Table Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">

          <div>
            <h2 className="text-lg font-extrabold text-[#0a2e5c]">
              Your Refund History
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              View the details of your orders currently being refunded.
            </p>
          </div>

          {/* Search */}
          <div className="relative w-full sm:max-w-[280px]">
            <FiSearch
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order ID..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#0a2e5c] focus:bg-white focus:ring-4 focus:ring-blue-50"
            />
          </div>
        </div>

        {/* DataGrid */}
        {filteredOrders.length > 0 ? (
          <div className="w-full p-3 sm:p-5">
            <DataGrid
              rows={rows}
              columns={columns}
              autoHeight
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 10,
                  },
                },
              }}
              pageSizeOptions={[10, 20, 50]}
              disableRowSelectionOnClick
              sx={{
                border: "none",
                color: "#334155",
                fontSize: "13px",

                "& .MuiDataGrid-columnHeaders": {
                  backgroundColor: "#f8faff",
                  borderBottom: "1px solid #e9eef5",
                  borderRadius: "10px",
                  minHeight: "55px !important",
                  maxHeight: "55px !important",
                },

                "& .MuiDataGrid-columnHeaderTitle": {
                  fontWeight: 800,
                  fontSize: "11px",
                  color: "#64748b",
                  letterSpacing: "0.5px",
                },

                "& .MuiDataGrid-cell": {
                  borderBottom: "1px solid #f1f5f9",
                  display: "flex",
                  alignItems: "center",
                  outline: "none !important",
                },

                "& .MuiDataGrid-row": {
                  minHeight: "75px !important",
                  maxHeight: "75px !important",
                  transition: "background-color 0.2s ease",
                },

                "& .MuiDataGrid-row:hover": {
                  backgroundColor: "#f8faff",
                },

                "& .MuiDataGrid-footerContainer": {
                  borderTop: "1px solid #e9eef5",
                  color: "#64748b",
                },

                "& .MuiTablePagination-root": {
                  color: "#64748b",
                  fontSize: "12px",
                },

                "& .MuiDataGrid-columnSeparator": {
                  display: "none",
                },

                "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within": {
                  outline: "none",
                },

                "& .MuiDataGrid-overlay": {
                  backgroundColor: "#fff",
                },
              }}
            />
          </div>
        ) : (

          /* Empty State */
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">

            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-orange-50 text-[#ff5a1f]">
              <FiInbox size={37} />
            </div>

            <h3 className="text-xl font-extrabold text-[#0a2e5c]">
              {search
                ? "No matching refund orders"
                : "No refund orders yet"}
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
              {search
                ? "We couldn't find any refund orders matching your search. Try another order ID."
                : "You don't currently have any orders being refunded. Your refund requests will appear here when available."}
            </p>

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-5 rounded-xl bg-[#0a2e5c] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#123f75]"
              >
                Clear Search
              </button>
            )}

          </div>
        )}
      </div>

      {/* Information Footer */}
      <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0a2e5c] shadow-sm">
          <FiShieldIcon />
        </div>

        <div>
          <h3 className="text-sm font-bold text-[#0a2e5c]">
            Need help with a refund?
          </h3>

          <p className="mt-1 text-xs leading-6 text-slate-500">
            Select View on any order to see its details and available
            refund information.
          </p>
        </div>
      </div>

    </div>
  );
};

// Small security icon
const FiShieldIcon = () => (
  <FiLock size={20} />
);

export default AllRefundOrders;