"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import {
  AiOutlineDelete,
  AiOutlineEye,
  AiOutlineShop,
  AiOutlineSearch,
  AiOutlineUser,
  AiOutlineCalendar,
  AiOutlineReload,
} from "react-icons/ai";
import {
  MdOutlinePeopleAlt,
  MdOutlineStorefront,
} from "react-icons/md";
import { RxCross1 } from "react-icons/rx";
import {
  FiMapPin,
  FiMail,
} from "react-icons/fi";
import {
  Avatar,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  Tooltip,
} from "@mui/material";
import { IoShieldCheckmarkSharp } from "react-icons/io5";
import axios from "axios";
import { toast } from "react-toastify";

import { server } from "@/lib/server";
import { getAllSellers } from "@/redux/actions/sellers";
import { Link } from "@/lib/router-compat";

const NAVY = "#0a2e5c";
const ORANGE = "#ff5a1f";

const AdminDashboardSellers = () => {
  const dispatch: any = useDispatch();

  const { sellers = [] } = useSelector(
    (state: any) => state.seller
  );

  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [selectedSeller, setSelectedSeller] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const refreshSellers = useCallback(async () => {
    setRefreshing(true);

    try {
      await dispatch(getAllSellers());
    } catch {
      toast.error("Unable to refresh sellers.");
    } finally {
      setRefreshing(false);
    }
  }, [dispatch]);

  useEffect(() => {
    dispatch(getAllSellers());
  }, [dispatch]);

  const filteredSellers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return sellers;

    return sellers.filter((seller: any) =>
      [
        seller?.name,
        seller?.email,
        seller?.address,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      )
    );
  }, [sellers, search]);

  const recentSellers = useMemo(() => {
    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;

    return sellers.filter((seller: any) => {
      const date = new Date(seller?.createdAt).getTime();

      return Number.isFinite(date) && date >= cutoff;
    }).length;
  }, [sellers]);

  const handleDelete = async () => {
    if (!selectedSeller?._id || deleting) return;

    setDeleting(true);

    try {
      const response = await axios.delete(
        `${server}/shop/delete-seller/${selectedSeller._id}`,
        { withCredentials: true }
      );

      toast.success(
        response?.data?.message || "Seller deleted successfully."
      );

      setOpen(false);
      setSelectedSeller(null);

      await dispatch(getAllSellers());
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Unable to delete seller. Please try again."
      );
    } finally {
      setDeleting(false);
    }
  };

  const columns: GridColDef[] = [
    {
      field: "serialNumber",
      headerName: "S/N",
      width: 72,
      minWidth: 72,
      maxWidth: 72,
      sortable: false,
      filterable: false,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => (
        <span className="w-full text-center text-sm font-semibold tabular-nums text-slate-500">
          {params.value}
        </span>
      ),
    },
    {
      field: "seller",
      headerName: "SELLER",
      minWidth: 240,
      flex: 1.3,
      align: "left",
      headerAlign: "left",
      sortable: true,
      renderCell: (params) => (
        <div className="flex h-full min-w-0 items-center gap-3 py-1">
          <Avatar
            src={params.row.avatar}
            alt={params.row.name}
            sx={{
              width: 42,
              height: 42,
              bgcolor: "#e8eef8",
              color: NAVY,
              fontWeight: 700,
              fontSize: 15,
            }}
          >
            {params.row.name?.charAt(0)?.toUpperCase() || "S"}
          </Avatar>

          <div className="min-w-0">
            <p className="truncate font-semibold text-slate-800">
              {params.row.name}
            </p>
          </div>
        </div>
      ),
    },
    {
      field: "email",
      headerName: "EMAIL ADDRESS",
      minWidth: 220,
      flex: 1.2,
      align: "left",
      headerAlign: "left",
      renderCell: (params) => (
        <div className="flex h-full min-w-0 items-center gap-2 text-sm text-slate-600">
          <FiMail className="shrink-0 text-slate-400" />
          <span className="truncate">{params.value || "Not provided"}</span>
        </div>
      ),
    },
    {
      field: "address",
      headerName: "LOCATION",
      minWidth: 180,
      flex: 1,
      align: "left",
      headerAlign: "left",
      renderCell: (params) => (
        <div className="flex h-full min-w-0 items-center gap-2 text-sm text-slate-600">
          <FiMapPin className="shrink-0 text-slate-400" />
          <span className="truncate">{params.value || "Not provided"}</span>
        </div>
      ),
    },
    {
      field: "joinedAt",
      headerName: "DATE JOINED",
      minWidth: 145,
      flex: 0.7,
      align: "left",
      headerAlign: "left",
      renderCell: (params) => (
        <div className="flex h-full items-center gap-2 text-sm text-slate-500">
          <AiOutlineCalendar className="text-slate-400" />
          {params.value || "—"}
        </div>
      ),
    },
    {
      field: "actions",
      headerName: "ACTIONS",
      minWidth: 125,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => (
        <div className="flex h-full items-center justify-center gap-1">
          <Tooltip title="Preview shop">
            <IconButton
              component={Link as any}
              href={`/shop/preview/${params.row.id}`}
              aria-label={`Preview ${params.row.name}'s shop`}
              size="small"
              sx={{
                color: NAVY,
                bgcolor: "#edf3fb",
                borderRadius: "10px",
                "&:hover": { bgcolor: "#dce8f8" },
              }}
            >
              <AiOutlineEye size={19} />
            </IconButton>
          </Tooltip>

          <Tooltip title="Delete seller">
            <IconButton
              onClick={() => {
                setSelectedSeller(params.row);
                setOpen(true);
              }}
              aria-label={`Delete ${params.row.name}`}
              size="small"
              sx={{
                color: "#dc2626",
                bgcolor: "#fff1f2",
                borderRadius: "10px",
                "&:hover": { bgcolor: "#ffe4e6" },
              }}
            >
              <AiOutlineDelete size={19} />
            </IconButton>
          </Tooltip>
        </div>
      ),
    },
  ];

  const rows = useMemo(
    () =>
      filteredSellers.map((seller: any, index: number) => ({
        id: seller._id,
        serialNumber: index + 1,
        name: seller.name || "Unnamed seller",
        email: seller.email || "",
        address: seller.address || "",
        joinedAt: seller.createdAt
          ? new Date(seller.createdAt).toLocaleDateString(
              "en-US",
              {
                month: "short",
                day: "numeric",
                year: "numeric",
              }
            )
          : "—",
        avatar: seller.avatar?.url || "",
      })),
    [filteredSellers]
  );

  const stats = [
    {
      title: "Total Sellers",
      value: sellers.length,
      description: "Registered marketplace sellers",
      icon: MdOutlinePeopleAlt,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-700",
      badge: "All time",
    },
    {
      title: "New This Month",
      value: recentSellers,
      description: "Joined in the last 30 days",
      icon: AiOutlineUser,
      iconBg: "bg-orange-50",
      iconColor: "text-orange-600",
      badge: "Last 30 days",
    },
    {
      title: "Seller Directory",
      value: filteredSellers.length,
      description: "Sellers matching your search",
      icon: MdOutlineStorefront,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      badge: search ? "Filtered" : "All sellers",
    },
  ];

  return (
    <div className="min-h-screen w-full min-w-0 bg-[#f4f7fc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-[1600px]">

        {/* Page header */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
              <AiOutlineShop size={17} />
              Marketplace management
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#0a2e5c] sm:text-3xl">
              Sellers
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Manage your marketplace partners, review their shop
              information, and keep your seller directory organized.
            </p>
          </div>

          <Button
            variant="outlined"
            onClick={refreshSellers}
            disabled={refreshing}
            startIcon={
              refreshing ? (
                <CircularProgress size={16} />
              ) : (
                <AiOutlineReload size={18} />
              )
            }
            sx={{
              alignSelf: "flex-start",
              borderColor: "#d7e1ef",
              color: NAVY,
              borderRadius: "12px",
              padding: "10px 18px",
              textTransform: "none",
              fontWeight: 600,
              backgroundColor: "#fff",
              "&:hover": {
                borderColor: NAVY,
                backgroundColor: "#f8faff",
              },
            }}
          >
            {refreshing ? "Refreshing..." : "Refresh data"}
          </Button>
        </div>

        {/* Statistics */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl ${stat.iconBg} ${stat.iconColor}`}
                  >
                    <Icon size={25} />
                  </div>

                  <span className="rounded-full bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-500">
                    {stat.badge}
                  </span>
                </div>

                <p className="mt-5 text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                <h2 className="mt-1 text-3xl font-bold tracking-tight text-[#0a2e5c]">
                  {stat.value.toLocaleString()}
                </h2>

                <p className="mt-2 text-xs text-slate-400">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Seller directory */}
        <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#0a2e5c]">
                All marketplace sellers
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View seller profiles and manage access to the marketplace.
              </p>
            </div>

            <div className="relative w-full lg:max-w-sm">
              <AiOutlineSearch
                size={20}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email or address..."
                aria-label="Search sellers"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#0a2e5c] focus:bg-white focus:ring-4 focus:ring-blue-50"
              />
            </div>
          </div>

          <div className="w-full">
            <DataGrid
              rows={rows}
              columns={columns}
              autoHeight
              disableRowSelectionOnClick
              pageSizeOptions={[10, 25, 50]}
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 10,
                    page: 0,
                  },
                },
              }}
              localeText={{
                noRowsLabel: search
                  ? "No sellers match your search."
                  : "No sellers have registered yet.",
              }}
              sx={{
                border: 0,
                color: "#334155",
                fontSize: "13px",
                "& .MuiDataGrid-columnHeaders": {
                  backgroundColor: "#f8faff",
                  borderBottom: "1px solid #e8edf5",
                  minHeight: "54px !important",
                  maxHeight: "54px !important",
                },
                "& .MuiDataGrid-columnHeaderTitle": {
                  fontWeight: 700,
                  fontSize: "10px",
                  letterSpacing: "0.08em",
                  color: "#64748b",
                },
                "& .MuiDataGrid-cell": {
                  borderBottom: "1px solid #f1f5f9",
                  outline: "none",
                  display: "flex",
                  alignItems: "center",
                },
                "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within":
                  {
                    outline: "none",
                  },
                "& .MuiDataGrid-row": {
                  minHeight: "76px !important",
                  maxHeight: "76px !important",
                  transition: "background-color 150ms ease",
                },
                "& .MuiDataGrid-row:hover": {
                  backgroundColor: "#f8faff",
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
                  display: "none",
                },
              }}
            />
          </div>

          <div className="flex flex-col gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <span>
              Showing{" "}
              <strong className="text-slate-700">
                {rows.length.toLocaleString()}
              </strong>{" "}
              matching seller{rows.length === 1 ? "" : "s"}
            </span>

            <span className="flex items-center gap-1.5">
              <IoShieldCheckmarkSharp className="text-emerald-500" size={15} />
              Seller management dashboard
            </span>
          </div>
        </section>
      </div>

      {/* Delete confirmation modal */}
      {open && (
        <div
          className="fixed inset-0 z-[999] flex items-center justify-center bg-[#07152b]/55 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !deleting) {
              setOpen(false);
              setSelectedSeller(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-seller-title"
            className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-red-500">
                  Account management
                </p>
                <h3
                  id="delete-seller-title"
                  className="mt-1 text-lg font-bold text-[#0a2e5c]"
                >
                  Delete seller
                </h3>
              </div>

              <IconButton
                aria-label="Close confirmation"
                disabled={deleting}
                onClick={() => {
                  setOpen(false);
                  setSelectedSeller(null);
                }}
                sx={{
                  bgcolor: "#f1f5f9",
                  "&:hover": { bgcolor: "#e2e8f0" },
                }}
              >
                <RxCross1 size={17} />
              </IconButton>
            </div>

            <div className="px-6 py-6">
              <div className="mb-5 flex items-center gap-4 rounded-2xl border border-red-100 bg-red-50/70 p-4">
                <Avatar
                  src={selectedSeller?.avatar}
                  sx={{
                    width: 52,
                    height: 52,
                    bgcolor: "#fee2e2",
                    color: "#b91c1c",
                    fontWeight: 700,
                  }}
                >
                  {selectedSeller?.name?.charAt(0)?.toUpperCase() || "S"}
                </Avatar>

                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-800">
                    {selectedSeller?.name}
                  </p>
                  <p className="truncate text-sm text-slate-500">
                    {selectedSeller?.email}
                  </p>
                </div>
              </div>

              <p className="text-sm leading-6 text-slate-600">
                Are you sure you want to delete this seller? This action
                may be irreversible and could affect their shop and
                associated marketplace data.
              </p>

              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button
                  variant="outlined"
                  disabled={deleting}
                  onClick={() => {
                    setOpen(false);
                    setSelectedSeller(null);
                  }}
                  sx={{
                    borderColor: "#dbe3ee",
                    color: "#475569",
                    borderRadius: "12px",
                    px: 3,
                    py: 1.2,
                    textTransform: "none",
                    fontWeight: 600,
                  }}
                >
                  Cancel
                </Button>

                <Button
                  variant="contained"
                  disabled={deleting}
                  onClick={handleDelete}
                  startIcon={
                    deleting ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : (
                      <AiOutlineDelete size={18} />
                    )
                  }
                  sx={{
                    bgcolor: "#dc2626",
                    borderRadius: "12px",
                    px: 3,
                    py: 1.2,
                    textTransform: "none",
                    fontWeight: 600,
                    boxShadow: "none",
                    "&:hover": {
                      bgcolor: "#b91c1c",
                      boxShadow: "none",
                    },
                  }}
                >
                  {deleting ? "Deleting..." : "Delete seller"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardSellers;
