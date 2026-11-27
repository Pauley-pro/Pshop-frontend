
"use client";

import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import Button from "@mui/material/Button";
import { DataGrid } from "@mui/x-data-grid";
import Link from "@/lib/router-compat";
import { getAllOrdersOfShop } from "@/redux/actions/order";
import {
  AiOutlineArrowRight,
  AiOutlineCheckCircle,
  AiOutlineClockCircle,
  AiOutlineInbox,
  AiOutlineReload,
  AiOutlineShoppingCart,
  AiOutlineWallet,
} from "react-icons/ai";

const ShopAllRefunds = () => {
  const { orders, isLoading } = useSelector(
    (state: any) => state.order
  );
  const { seller } = useSelector((state: any) => state.seller);

  const dispatch: any = useDispatch();

  useEffect(() => {
    if (seller?._id) {
      dispatch(getAllOrdersOfShop(seller._id));
    }
  }, [dispatch, seller?._id]);

  const refundOrders = useMemo(
    () =>
      (orders || []).filter(
        (item: any) =>
          item.status === "Processing refund" ||
          item.status === "Refund Success"
      ),
    [orders]
  );

  const processingRefunds = refundOrders.filter(
    (item: any) => item.status === "Processing refund"
  );

  const successfulRefunds = refundOrders.filter(
    (item: any) => item.status === "Refund Success"
  );

  const totalRefundAmount = refundOrders.reduce(
    (total: number, item: any) =>
      total + (Number(item.totalPrice) || 0),
    0
  );

  const rows = refundOrders.map((item: any) => ({
    id: item._id,
    itemsQty: item.cart?.length || 0,
    total: `US$ ${Number(item.totalPrice || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`,
    status: item.status,
  }));

  const columns: any[] = [
    {
      field: "id",
      headerName: "ORDER ID",
      minWidth: 180,
      flex: 1,
      renderCell: (params: any) => (
        <span className="font-semibold text-[#0B2D5C]">
          #{String(params.value).slice(-8).toUpperCase()}
        </span>
      ),
    },
    {
      field: "status",
      headerName: "REFUND STATUS",
      minWidth: 180,
      flex: 1,
      sortable: true,
      renderCell: (params: any) => {
        const isSuccessful = params.value === "Refund Success";

        return (
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
              isSuccessful
                ? "bg-emerald-50 text-emerald-700"
                : "bg-orange-50 text-orange-700"
            }`}
          >
            {isSuccessful ? (
              <AiOutlineCheckCircle size={15} />
            ) : (
              <AiOutlineClockCircle size={15} />
            )}
            {params.value}
          </span>
        );
      },
    },
    {
      field: "itemsQty",
      headerName: "ITEMS",
      type: "number",
      minWidth: 110,
      flex: 0.6,
      align: "center",
      headerAlign: "center",
      renderCell: (params: any) => (
        <span className="font-medium text-slate-600">
          {params.value} {params.value === 1 ? "item" : "items"}
        </span>
      ),
    },
    {
      field: "total",
      headerName: "ORDER TOTAL",
      minWidth: 150,
      flex: 0.8,
      renderCell: (params: any) => (
        <span className="font-bold text-[#0B2D5C]">
          {params.value}
        </span>
      ),
    },
    {
      field: "action",
      headerName: "ACTION",
      minWidth: 120,
      flex: 0.6,
      sortable: false,
      filterable: false,
      renderCell: (params: any) => (
        <Link href={`/order/${params.row.id}`}>
          <Button
            variant="outlined"
            endIcon={<AiOutlineArrowRight size={16} />}
            sx={{
              minWidth: 0,
              borderRadius: "10px",
              borderColor: "#DCE5F1",
              color: "#0B2D5C",
              fontSize: "12px",
              fontWeight: 700,
              textTransform: "none",
              padding: "7px 12px",
              "&:hover": {
                borderColor: "#FF5A1F",
                color: "#FF5A1F",
                backgroundColor: "#FFF7F3",
              },
            }}
          >
            View
          </Button>
        </Link>
      ),
    },
  ];

  const summaryCards = [
    {
      title: "Total Refunds",
      value: refundOrders.length,
      description: "All refund orders",
      icon: <AiOutlineInbox size={23} />,
      iconBg: "bg-blue-50",
      iconColor: "text-[#0B2D5C]",
    },
    {
      title: "Processing",
      value: processingRefunds.length,
      description: "Awaiting completion",
      icon: <AiOutlineClockCircle size={23} />,
      iconBg: "bg-orange-50",
      iconColor: "text-[#FF5A1F]",
    },
    {
      title: "Successful",
      value: successfulRefunds.length,
      description: "Completed refunds",
      icon: <AiOutlineCheckCircle size={23} />,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
    },
    {
      title: "Refund Order Value",
      value: `US$ ${totalRefundAmount.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      description: "Combined order value",
      icon: <AiOutlineWallet size={23} />,
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
      isAmount: true,
    },
  ];

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1700px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#FF5A1F]">
            <AiOutlineReload size={16} />
            Order Management
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-[#0B2D5C] sm:text-3xl">
            Refunds
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Review refund requests and monitor their completion status.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm">
          <AiOutlineShoppingCart size={18} className="text-[#FF5A1F]" />
          {refundOrders.length} refund orders
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <div
            key={card.title}
            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  {card.title}
                </p>

                <h2
                  className={`mt-2 font-extrabold tracking-tight text-[#0B2D5C] ${
                    card.isAmount
                      ? "break-all text-xl sm:text-2xl"
                      : "text-3xl"
                  }`}
                >
                  {card.value}
                </h2>
              </div>

              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${card.iconBg} ${card.iconColor}`}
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

      {/* REFUND TABLE */}
      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-lg font-extrabold text-[#0B2D5C]">
              Refund Orders
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              A list of orders currently being refunded or already refunded.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-lg bg-[#F3F6FC] px-3 py-2 text-xs font-semibold text-slate-600">
            <AiOutlineInbox size={16} />
            {refundOrders.length} records
          </div>
        </div>

        {isLoading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-[#0B2D5C]" />
            <p className="text-sm font-medium text-slate-500">
              Loading refund orders...
            </p>
          </div>
        ) : refundOrders.length === 0 ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center px-5 py-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F3F6FC] text-[#0B2D5C]">
              <AiOutlineInbox size={32} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-[#0B2D5C]">
              No refund orders yet
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
              Refund requests will appear here when customers request refunds
              for their orders.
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
              pageSizeOptions={[10, 25, 50]}
              disableRowSelectionOnClick
              autoHeight
              sx={{
                border: 0,
                color: "#475569",
                fontSize: "13px",
                "& .MuiDataGrid-columnHeaders": {
                  backgroundColor: "#F8FAFD",
                  borderBottom: "1px solid #E9EEF5",
                  minHeight: "54px !important",
                  maxHeight: "54px !important",
                },
                "& .MuiDataGrid-columnHeaderTitle": {
                  fontWeight: 800,
                  fontSize: "11px",
                  color: "#64748B",
                  letterSpacing: "0.06em",
                },
                "& .MuiDataGrid-cell": {
                  borderBottom: "1px solid #F1F5F9",
                  outline: "none !important",
                },
                "& .MuiDataGrid-row:hover": {
                  backgroundColor: "#F8FAFD",
                },
                "& .MuiDataGrid-footerContainer": {
                  borderTop: "1px solid #E9EEF5",
                },
                "& .MuiTablePagination-root": {
                  color: "#64748B",
                  fontSize: "12px",
                },
                "& .MuiDataGrid-columnSeparator": {
                  color: "#E2E8F0",
                },
                "& .MuiDataGrid-cell:focus-within": {
                  outline: "none",
                },
              }}
            />
          </div>
        )}
      </section>

      <p className="flex items-center justify-center gap-2 px-3 text-center text-xs leading-5 text-slate-400">
        <AiOutlineCheckCircle
          size={15}
          className="shrink-0 text-emerald-500"
        />
        Keep track of refund requests to ensure a smooth customer experience.
      </p>
    </div>
  );
};

export default ShopAllRefunds;
