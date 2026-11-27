"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAllUsers } from "@/redux/actions/user";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import axios from "axios";
import { server } from "@/lib/server";
import { toast } from "react-toastify";
import { RxCross1 } from "react-icons/rx";
import {
  FiUsers,
  FiUserCheck,
  FiShield,
  FiSearch,
  FiTrash2,
  FiCalendar,
  FiMail,
  FiAlertTriangle,
} from "react-icons/fi";

const THEME = {
  navy: "#0a2e5c",
  orange: "#ff5a1f",
};

const AdminDashboardUsers = () => {
  const dispatch: any = useDispatch();
  const { users } = useSelector((state: any) => state.user);

  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [userId, setUserId] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    dispatch(getAllUsers());
  }, [dispatch]);

  const userList = useMemo(() => {
    return Array.isArray(users) ? users : [];
  }, [users]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return userList;

    return userList.filter((user: any) =>
      [user.name, user.email, user.role, user._id]
        .some((value) =>
          String(value ?? "").toLowerCase().includes(query)
        )
    );
  }, [userList, search]);

  const totalAdmins = userList.filter(
    (user: any) => user.role?.toLowerCase() === "admin"
  ).length;

  const totalSellers = userList.filter(
    (user: any) => user.role?.toLowerCase() === "seller"
  ).length;

  const newUsers = userList.filter((user: any) => {
    if (!user.createdAt) return false;

    const createdAt = new Date(user.createdAt);
    const now = new Date();
    const sevenDaysAgo = new Date(now);

    sevenDaysAgo.setDate(now.getDate() - 7);

    return (
      !Number.isNaN(createdAt.getTime()) &&
      createdAt >= sevenDaysAgo &&
      createdAt <= now
    );
  }).length;

  const handleDelete = async () => {
    if (!userId || deleting) return;

    setDeleting(true);

    try {
      const { data } = await axios.delete(
        `${server}/user/delete-user/${userId}`,
        { withCredentials: true }
      );

      toast.success(data?.message ?? "Customer deleted successfully.");
      setOpen(false);
      setUserId("");

      await dispatch(getAllUsers());
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ?? "Unable to delete this customer."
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
      field: "name",
      headerName: "CUSTOMER",
      minWidth: 210,
      flex: 1.1,
      sortable: true,
      renderCell: (params) => {
        const name = String(params.row.name || "Unknown customer");
        const initials = name
          .split(" ")
          .filter(Boolean)
          .slice(0, 2)
          .map((part: string) => part[0])
          .join("")
          .toUpperCase();

        return (
          <div className="flex h-full items-center gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold"
              style={{
                backgroundColor: "#eaf0f9",
                color: THEME.navy,
              }}
            >
              {initials || "U"}
            </div>

            <div className="min-w-0">
              <p className="truncate font-semibold text-slate-800">
                {name}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      field: "email",
      headerName: "EMAIL ADDRESS",
      minWidth: 230,
      flex: 1.3,
      renderCell: (params) => (
        <div className="flex h-full min-w-0 items-center gap-2">
          <FiMail className="shrink-0 text-slate-400" size={15} />
          <span className="truncate text-sm text-slate-600">
            {params.value || "No email provided"}
          </span>
        </div>
      ),
    },
    {
      field: "role",
      headerName: "ACCOUNT ROLE",
      minWidth: 145,
      flex: 0.7,
      renderCell: (params) => {
        const role = String(params.value || "user");
        const isAdmin = role.toLowerCase() === "admin";
        const isSeller = role.toLowerCase() === "seller";

        return (
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold capitalize"
            style={
              isAdmin
                ? { backgroundColor: "#fef3c7", color: "#92400e" }
                : isSeller
                ? { backgroundColor: "#e0f2fe", color: "#075985" }
                : { backgroundColor: "#ecfdf5", color: "#047857" }
            }
          >
            {isAdmin && <FiShield size={13} />}
            {isSeller && <FiUserCheck size={13} />}
            {role}
          </span>
        );
      },
    },
    {
      field: "joinedAt",
      headerName: "DATE JOINED",
      minWidth: 145,
      flex: 0.7,
      renderCell: (params) => (
        <div className="flex h-full items-center gap-2 text-sm text-slate-500">
          <FiCalendar size={15} />
          {params.value || "—"}
        </div>
      ),
    },
    {
      field: "actions",
      headerName: "ACTIONS",
      minWidth: 105,
      flex: 0.45,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <button
          type="button"
          aria-label={`Delete ${params.row.name}`}
          title="Delete customer"
          onClick={() => {
            setUserId(String(params.row.id));
            setOpen(true);
          }}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-red-500 transition hover:border-red-200 hover:bg-red-100"
        >
          <FiTrash2 size={16} />
        </button>
      ),
    },
  ];

  const rows = filteredUsers.map((user: any, index: number) => ({
    id: user._id,
    serialNumber: index + 1,
    name: user.name,
    email: user.email,
    role: user.role,
    joinedAt: user.createdAt
      ? new Date(user.createdAt).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "—",
  }));

  const stats = [
    {
      label: "Total Customers",
      value: userList.length,
      icon: FiUsers,
      iconBg: "#eaf0f9",
      iconColor: THEME.navy,
      description: "All registered accounts",
    },
    {
      label: "New This Week",
      value: newUsers,
      icon: FiUserCheck,
      iconBg: "#dcfce7",
      iconColor: "#15803d",
      description: "Joined in the last 7 days",
    },
    {
      label: "Sellers",
      value: totalSellers,
      icon: FiUsers,
      iconBg: "#ffedd5",
      iconColor: "#ea580c",
      description: "Marketplace sellers",
    },
    {
      label: "Administrators",
      value: totalAdmins,
      icon: FiShield,
      iconBg: "#f3e8ff",
      iconColor: "#7e22ce",
      description: "Admin accounts",
    },
  ];

  return (
    <div className="min-h-screen min-w-0 w-full bg-[#f4f7fc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-[1600px]">
        {/* Page heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              <span>Administration</span>
              <span>/</span>
              <span style={{ color: THEME.orange }}>Customers</span>
            </div>

            <h1
              className="text-2xl font-bold tracking-tight sm:text-3xl"
              style={{ color: THEME.navy }}
            >
              Customer Management
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Manage customer accounts, review account roles, and keep track
              of new registrations across your Pshop marketplace.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:self-auto">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
              style={{ backgroundColor: THEME.navy }}
            >
              <FiUsers size={20} />
            </div>
            <div>
              <p className="text-xs text-slate-500">Registered accounts</p>
              <p className="text-lg font-bold" style={{ color: THEME.navy }}>
                {userList.length.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {stat.label}
                    </p>
                    <h2
                      className="mt-3 text-3xl font-bold tracking-tight"
                      style={{ color: THEME.navy }}
                    >
                      {stat.value.toLocaleString()}
                    </h2>
                  </div>

                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-2xl transition group-hover:scale-105"
                    style={{
                      backgroundColor: stat.iconBg,
                      color: stat.iconColor,
                    }}
                  >
                    <Icon size={22} />
                  </div>
                </div>

                <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-400">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Customer table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold" style={{ color: THEME.navy }}>
                All Customers
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredUsers.length}{" "}
                {filteredUsers.length === 1 ? "account" : "accounts"} found
              </p>
            </div>

            <div className="relative w-full lg:max-w-sm">
              <FiSearch
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, role"
                aria-label="Search customers"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
              />
            </div>
          </div>

          <div className="w-full min-w-0">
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
              rowHeight={76}
              columnHeaderHeight={54}
              sx={{
                border: 0,
                color: "#334155",
                fontFamily: "inherit",
                "& .MuiDataGrid-columnHeaders": {
                  backgroundColor: "#f8fafc",
                  borderBottom: "1px solid #e9eef5",
                },
                "& .MuiDataGrid-columnHeaderTitle": {
                  fontSize: "10px",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  color: "#64748b",
                },
                "& .MuiDataGrid-cell": {
                  borderBottom: "1px solid #f1f5f9",
                  outline: "none",
                },
                "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within":
                  {
                    outline: "none",
                  },
                "& .MuiDataGrid-row:hover": {
                  backgroundColor: "#f8faff",
                },
                "& .MuiDataGrid-footerContainer": {
                  borderTop: "1px solid #e9eef5",
                },
                "& .MuiTablePagination-root": {
                  color: "#64748b",
                },
                "& .MuiDataGrid-overlay": {
                  backgroundColor: "#ffffff",
                },
              }}
              slots={{
                noRowsOverlay: () => (
                  <div className="flex h-full min-h-[180px] flex-col items-center justify-center px-4 text-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                      <FiUsers size={23} />
                    </div>
                    <p className="font-semibold text-slate-700">
                      {search ? "No matching customers" : "No customers yet"}
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      {search
                        ? "Try another name, email, role, or customer ID."
                        : "Registered customer accounts will appear here."}
                    </p>
                  </div>
                ),
              }}
            />
          </div>
        </section>

        <p className="mt-5 text-center text-xs text-slate-400">
          Pshop Administration · Customer Management
        </p>
      </div>

      {/* Delete confirmation */}
      {open && (
        <div
          className="fixed inset-0 z-[999] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !deleting) {
              setOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-user-title"
            className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-red-500">
                  Account management
                </p>
                <h3
                  id="delete-user-title"
                  className="mt-1 text-lg font-bold text-slate-800"
                >
                  Delete customer
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={deleting}
                aria-label="Close dialog"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <RxCross1 size={18} />
              </button>
            </div>

            <div className="px-6 py-7">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                <FiAlertTriangle size={27} />
              </div>

              <p className="text-center text-base font-semibold text-slate-800">
                Are you sure you want to delete this customer?
              </p>

              <p className="mt-2 text-center text-sm leading-6 text-slate-500">
                This action may permanently remove the account. Make sure you
                have selected the correct customer before continuing.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={deleting}
                className="h-11 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-red-500 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting && (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                )}
                {deleting ? "Deleting..." : "Delete customer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardUsers;
