"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Link, { useNavigate } from "@/lib/router-compat";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import {
  FiCalendar,
  FiPlus,
  FiSearch,
  FiPackage,
  FiTrendingUp,
  FiDollarSign,
  FiEye,
  FiEdit2,
  FiTrash2,
  FiRefreshCw,
  FiTag,
  FiAlertCircle,
  FiX,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { deleteEvent, getAllEventsShop } from "@/redux/actions/event";

const BRAND = "#0a2e5c";

const ShopAllEvents = () => {
  const { events, isLoading } = useSelector((state: any) => state.events);
  const { seller } = useSelector((state: any) => state.seller);

  const dispatch: any = useDispatch();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (seller?._id) {
      dispatch(getAllEventsShop(seller._id));
    }
  }, [dispatch, seller?._id]);

  const eventList = useMemo(() => {
    if (!Array.isArray(events)) return [];
    return events;
  }, [events]);

  const totalStock = useMemo(
    () =>
      eventList.reduce(
        (total: number, event: any) => total + (Number(event.stock) || 0),
        0
      ),
    [eventList]
  );

  const totalSold = useMemo(
    () =>
      eventList.reduce(
        (total: number, event: any) => total + (Number(event.sold_out) || 0),
        0
      ),
    [eventList]
  );

  const averagePrice = useMemo(() => {
    if (!eventList.length) return 0;

    const total = eventList.reduce(
      (sum: number, event: any) =>
        sum + (Number(event.discountPrice) || 0),
      0
    );

    return total / eventList.length;
  }, [eventList]);

  const formatPrice = (value: number) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 2,
    }).format(value);

  const filteredEvents = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return eventList;

    return eventList.filter((event: any) =>
      String(event.name || "").toLowerCase().includes(term)
    );
  }, [eventList, search]);

  const handleDelete = async () => {
    if (!deleteTarget || isDeleting) return;

    setIsDeleting(true);

    try {
      await dispatch(deleteEvent(deleteTarget._id));
      setDeleteTarget(null);
    } catch {
      toast.error("Unable to delete this event. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: GridColDef[] = [
    {
      field: "name",
      headerName: "EVENT",
      minWidth: 220,
      flex: 1.5,
      sortable: true,
      renderCell: (params) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-blue-50 text-[#0a2e5c]">
            {params.row.image ? (
              <img
                src={params.row.image}
                alt={params.row.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <FiCalendar size={19} />
            )}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-800">
              {params.row.name}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              ID: {String(params.row.id).slice(-8)}
            </p>
          </div>
        </div>
      ),
    },
    {
      field: "price",
      headerName: "PRICE",
      minWidth: 140,
      flex: 0.8,
      sortable: true,
      renderCell: (params) => (
        <div>
          <p className="text-sm font-bold text-slate-800">
            {formatPrice(params.row.discountPrice)}
          </p>
          {params.row.originalPrice > params.row.discountPrice &&
            params.row.discountPrice > 0 && (
              <p className="mt-1 text-xs text-slate-400 line-through">
                {formatPrice(params.row.originalPrice)}
              </p>
            )}
        </div>
      ),
    },
    {
      field: "stock",
      headerName: "STOCK",
      minWidth: 110,
      flex: 0.6,
      type: "number",
      renderCell: (params) => (
        <span
          className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
            params.row.stock <= 5
              ? "bg-rose-50 text-rose-600"
              : params.row.stock <= 15
              ? "bg-amber-50 text-amber-700"
              : "bg-emerald-50 text-emerald-700"
          }`}
        >
          {params.row.stock} available
        </span>
      ),
    },
    {
      field: "sold",
      headerName: "SOLD",
      minWidth: 90,
      flex: 0.5,
      type: "number",
      renderCell: (params) => (
        <span className="text-sm font-semibold text-slate-700">
          {params.row.sold}
        </span>
      ),
    },
    {
      field: "schedule",
      headerName: "SCHEDULE",
      minWidth: 190,
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <div className="py-2 text-xs leading-5 text-slate-500">
          <p>{params.row.startDate || "Start date not set"}</p>
          <p>{params.row.endDate || "End date not set"}</p>
        </div>
      ),
    },
    {
      field: "actions",
      headerName: "ACTIONS",
      minWidth: 160,
      flex: 0.85,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <div className="flex items-center gap-1">
          <Link
            href={`/dashboard-edit-event/${params.row.id}`}
            title="Edit event"
            aria-label={`Edit ${params.row.name}`}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-amber-50 hover:text-amber-700"
          >
            <FiEdit2 size={16} />
          </Link>

          <Link
            href={`/product/${params.row.id}?isEvent=true`}
            title="Preview event"
            aria-label={`Preview ${params.row.name}`}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-blue-50 hover:text-[#0a2e5c]"
          >
            <FiEye size={17} />
          </Link>

          <button
            type="button"
            onClick={() => setDeleteTarget(params.row)}
            title="Delete event"
            aria-label={`Delete ${params.row.name}`}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <FiTrash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  const rows = useMemo(
    () =>
      filteredEvents.map((event: any) => ({
        id: event._id,
        _id: event._id,
        name: event.name || "Untitled event",
        discountPrice: Number(event.discountPrice) || 0,
        originalPrice: Number(event.originalPrice) || 0,
        stock: Number(event.stock) || 0,
        sold: Number(event.sold_out) || 0,
        image: event.images?.[0]?.url || event.images?.[0] || "",
        startDate: event.start_Date
          ? new Date(event.start_Date).toLocaleDateString()
          : "",
        endDate: event.Finish_Date
          ? new Date(event.Finish_Date).toLocaleDateString()
          : "",
      })),
    [filteredEvents]
  );

  const stats = [
    {
      label: "Total events",
      value: eventList.length.toLocaleString(),
      icon: FiCalendar,
      description: "Events in your shop",
      iconBg: "bg-blue-50",
      iconColor: "text-blue-700",
    },
    {
      label: "Available stock",
      value: totalStock.toLocaleString(),
      icon: FiPackage,
      description: "Units available",
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
    },
    {
      label: "Units sold",
      value: totalSold.toLocaleString(),
      icon: FiTrendingUp,
      description: "Recorded event sales",
      iconBg: "bg-violet-50",
      iconColor: "text-violet-700",
    },
    {
      label: "Average price",
      value: formatPrice(averagePrice),
      icon: FiDollarSign,
      description: "Across listed events",
      iconBg: "bg-amber-50",
      iconColor: "text-amber-700",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/80 px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-[1600px]">
        {/* Header */}
        <div className="mb-7 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              Seller workspace
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Events management
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
              Manage your events, monitor inventory, and keep your shop organized.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => seller?._id && dispatch(getAllEventsShop(seller._id))}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
            >
              <FiRefreshCw className={isLoading ? "animate-spin" : ""} />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => navigate("/dashboard-create-event")}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a2e5c] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-950/10 transition hover:bg-[#123d75]"
            >
              <FiPlus size={18} />
              Create event
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {stat.label}
                    </p>
                    <p className="mt-3 break-words text-2xl font-extrabold tracking-tight text-slate-900">
                      {stat.value}
                    </p>
                  </div>

                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.iconBg} ${stat.iconColor}`}
                  >
                    <Icon size={21} />
                  </span>
                </div>

                <p className="mt-3 text-xs text-slate-400">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Events table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                All events
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredEvents.length}{" "}
                {filteredEvents.length === 1 ? "event" : "events"} found
              </p>
            </div>

            <div className="relative w-full lg:max-w-sm">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events by name..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-50"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="flex min-h-[320px] flex-col items-center justify-center gap-4">
              <div className="h-11 w-11 animate-spin rounded-full border-4 border-blue-100 border-t-[#0a2e5c]" />
              <p className="text-sm font-medium text-slate-500">
                Loading your events...
              </p>
            </div>
          ) : eventList.length === 0 ? (
            <div className="flex min-h-[330px] flex-col items-center justify-center px-5 py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-[#0a2e5c]">
                <FiCalendar size={30} />
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                No events yet
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                Create your first event to start organizing and promoting it through your shop.
              </p>

              <button
                type="button"
                onClick={() => navigate("/dashboard-create-event")}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0a2e5c] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#123d75]"
              >
                <FiPlus size={17} />
                Create your first event
              </button>
            </div>
          ) : rows.length === 0 ? (
            <div className="flex min-h-[250px] flex-col items-center justify-center px-5 text-center">
              <FiAlertCircle size={28} className="text-slate-400" />
              <p className="mt-3 font-semibold text-slate-700">
                No matching events
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Try another search term.
              </p>
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-3 text-sm font-semibold text-[#0a2e5c] hover:underline"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="w-full">
              <DataGrid
                rows={rows}
                columns={columns}
                loading={isLoading}
                autoHeight
                disableRowSelectionOnClick
                pageSizeOptions={[5, 10, 25]}
                initialState={{
                  pagination: {
                    paginationModel: { pageSize: 10, page: 0 },
                  },
                }}
                sx={{
                  border: 0,
                  color: "#334155",
                  fontFamily: "inherit",
                  "& .MuiDataGrid-columnHeaders": {
                    backgroundColor: "#f8fafc",
                    borderBottom: "1px solid #e2e8f0",
                    minHeight: "54px !important",
                    maxHeight: "54px !important",
                  },
                  "& .MuiDataGrid-columnHeaderTitle": {
                    fontSize: "10px",
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    color: "#64748b",
                  },
                  "& .MuiDataGrid-cell": {
                    borderBottom: "1px solid #f1f5f9",
                    display: "flex",
                    alignItems: "center",
                    whiteSpace: "normal",
                    outline: "none !important",
                  },
                  "& .MuiDataGrid-row": {
                    minHeight: "76px !important",
                    maxHeight: "none !important",
                    transition: "background-color 150ms ease",
                  },
                  "& .MuiDataGrid-row:hover": {
                    backgroundColor: "#f8fafc",
                  },
                  "& .MuiDataGrid-footerContainer": {
                    borderTop: "1px solid #e2e8f0",
                  },
                  "& .MuiTablePagination-root": {
                    color: "#64748b",
                    fontSize: "12px",
                  },
                  "& .MuiDataGrid-columnSeparator": {
                    color: "#e2e8f0",
                  },
                  "& .MuiDataGrid-virtualScroller": {
                    overflowX: "auto",
                  },
                }}
              />
            </div>
          )}
        </div>

        {/* Delete confirmation */}
        {deleteTarget && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
            onClick={() => !isDeleting && setDeleteTarget(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-event-title"
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                <FiTrash2 size={22} />
              </div>

              <h3
                id="delete-event-title"
                className="mt-5 text-lg font-extrabold text-slate-900"
              >
                Delete this event?
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                You are about to delete{" "}
                <span className="font-bold text-slate-800">
                  {deleteTarget.name}
                </span>
                . This action may not be reversible.
              </p>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleDelete}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-rose-700 disabled:opacity-60"
                >
                  {isDeleting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <FiTrash2 size={16} />
                      Delete event
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShopAllEvents;
