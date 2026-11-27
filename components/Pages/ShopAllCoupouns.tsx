"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import Button from "@mui/material/Button";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import {
  FiArrowUpRight,
  FiAlertCircle,
  FiCheckCircle,
  FiChevronDown,
  FiClock,
  FiCopy,
  FiEdit2,
  FiPlus,
  FiPercent,
  FiSearch,
  FiShoppingBag,
  FiCheck,
  FiTag,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { server } from "@/lib/server";
import { getAllProductsShop } from "@/redux/actions/product";

type Coupon = {
  _id: string;
  name: string;
  value: number | string;
  minAmount?: number | string;
  maxAmount?: number | string;
  selectedProduct?: string;
  selectedProducts?: string;
  createdAt?: string;
};

type CouponRow = {
  id: string;
  name: string;
  value: number;
  minAmount?: number;
  maxAmount?: number;
  selectedProducts?: string;
  createdAt?: string;
};

const brand = "#0a2e5c";

const inputClass =
  "mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#0a2e5c] focus:ring-4 focus:ring-blue-900/5";

const labelClass =
  "block text-sm font-semibold text-slate-700";

const ShopAllCoupouns = () => {
  const dispatch: any = useDispatch();
  const { seller } = useSelector((state: any) => state.seller);
  const { products } = useSelector((state: any) => state.products);

  const [open, setOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [couponToDelete, setCouponToDelete] = useState<Coupon | null>(null);
  const [search, setSearch] = useState("");
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [productDropdownOpen, setProductDropdownOpen] = useState(false);
  const [productSearch, setProductSearch] = useState("");

  const [name, setName] = useState("");
  const [value, setValue] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);

  const resetForm = () => {
    setName("");
    setValue("");
    setMinAmount("");
    setMaxAmount("");
    setSelectedProducts([]);
    setEditingCoupon(null);
  };

  const fetchCoupons = useCallback(async () => {
    if (!seller?._id) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    try {
      const response = await axios.get(
        `${server}/coupon/get-coupon/${seller._id}`,
        { withCredentials: true }
      );

      setCoupons(response.data?.couponCodes ?? []);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Unable to load your discount codes."
      );
    } finally {
      setIsLoading(false);
    }
  }, [seller?._id]);

  useEffect(() => {
    fetchCoupons();
  }, [fetchCoupons]);

  useEffect(() => {
    if (seller?._id) dispatch(getAllProductsShop(seller._id));
  }, [dispatch, seller?._id]);

  const sellerProducts = useMemo(
    () => (Array.isArray(products)
      ? products.filter((product: any) => String(product.shopId) === String(seller?._id))
      : []),
    [products, seller?._id]
  );

  const rows: CouponRow[] = useMemo(() => {
    return coupons.map((coupon) => ({
      id: coupon._id,
      name: coupon.name,
      value: Number(coupon.value) || 0,
      minAmount:
        coupon.minAmount !== undefined
          ? Number(coupon.minAmount)
          : undefined,
      maxAmount:
        coupon.maxAmount !== undefined
          ? Number(coupon.maxAmount)
          : undefined,
      selectedProducts: coupon.selectedProduct ?? coupon.selectedProducts,
      createdAt: coupon.createdAt,
    }));
  }, [coupons]);

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return rows;

    return rows.filter(
      (coupon) =>
        coupon.name.toLowerCase().includes(query) ||
        coupon.selectedProducts?.toLowerCase().includes(query)
    );
  }, [rows, search]);

  const totalCoupons = coupons.length;

  const openCreateModal = () => {
    resetForm();
    setOpen(true);
  };

  const openEditModal = (id: string) => {
    const coupon = coupons.find((item) => item._id === id);
    if (!coupon) return;
    setEditingCoupon(coupon);
    setName(coupon.name || "");
    setValue(String(coupon.value ?? ""));
    setMinAmount(coupon.minAmount == null ? "" : String(coupon.minAmount));
    setMaxAmount(coupon.maxAmount == null ? "" : String(coupon.maxAmount));
    const existing = coupon.selectedProduct ?? coupon.selectedProducts ?? "";
    setSelectedProducts(existing ? String(existing).split(",").map((s) => s.trim()).filter(Boolean) : []);
    setOpen(true);
  };

  const closeCouponModal = () => {
    if (isSubmitting) return;
    setOpen(false);
    resetForm();
  };

  const averageDiscount =
    totalCoupons > 0
      ? Math.round(
        coupons.reduce(
          (total, coupon) => total + (Number(coupon.value) || 0),
          0
        ) / totalCoupons
      )
      : 0;

  const highestDiscount =
    totalCoupons > 0
      ? Math.max(
        ...coupons.map((coupon) => Number(coupon.value) || 0)
      )
      : 0;

  const handleDelete = async (id: string) => {
    const coupon = coupons.find((item) => item._id === id);

    if (!coupon) return;

    setDeletingId(id);

    try {
      await axios.delete(`${server}/coupon/delete-coupon/${id}`, {
        withCredentials: true,
      });

      setCoupons((previous) =>
        previous.filter((item) => item._id !== id)
      );

      toast.success("Coupon code deleted successfully.");
      setCouponToDelete(null);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Failed to delete coupon code."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!seller?._id) {
      toast.error("Your seller account could not be found.");
      return;
    }

    const discount = Number(value);
    const minimum = minAmount === "" ? null : Number(minAmount);
    const maximum = maxAmount === "" ? null : Number(maxAmount);

    if (!name.trim()) {
      toast.error("Please enter a coupon code name.");
      return;
    }

    if (!Number.isFinite(discount) || discount <= 0 || discount > 100) {
      toast.error("Discount must be greater than 0 and no more than 100%.");
      return;
    }

    if (
      minimum !== null &&
      (!Number.isFinite(minimum) || minimum < 0)
    ) {
      toast.error("Minimum amount must be zero or greater.");
      return;
    }

    if (
      maximum !== null &&
      (!Number.isFinite(maximum) || maximum < 0)
    ) {
      toast.error("Maximum amount must be zero or greater.");
      return;
    }

    if (
      minimum !== null &&
      maximum !== null &&
      maximum < minimum
    ) {
      toast.error("Maximum amount cannot be less than minimum amount.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        name: name.trim(),
        minAmount: minimum,
        maxAmount: maximum,
        selectedProduct: selectedProducts.length === 0 ? null : selectedProducts.join(","),
        value: discount,
      };

      if (editingCoupon) {
        await axios.put(
          `${server}/coupon/update-coupon/${editingCoupon._id}`,
          payload,
          { withCredentials: true }
        );
      } else {
        await axios.post(
          `${server}/coupon/create-coupon-code`,
          payload,
          { withCredentials: true }
        );
      }

      toast.success(editingCoupon ? "Coupon code updated successfully." : "Coupon code created successfully.");
      setOpen(false);
      resetForm();

      // Refresh the list without reloading the entire page.
      await fetchCoupons();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
        `Unable to ${editingCoupon ? "update" : "create"} the coupon code. Please try again.`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopy = async (couponName: string) => {
    try {
      await navigator.clipboard.writeText(couponName);
      toast.success("Coupon code copied to clipboard.");
    } catch {
      toast.error("Unable to copy the coupon code.");
    }
  };

  const columns: GridColDef<CouponRow>[] = [
    {
      field: "name",
      headerName: "COUPON CODE",
      minWidth: 190,
      flex: 1.3,
      sortable: true,
      renderCell: (params) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c]">
            <FiTag size={18} />
          </div>

          <div className="min-w-0">
            <p className="truncate font-bold text-slate-800">
              {params.row.name}
            </p>
          </div>
        </div>
      ),
    },
    {
      field: "value",
      headerName: "DISCOUNT",
      minWidth: 130,
      flex: 0.7,
      renderCell: (params) => (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-700">
          {params.row.value}%
        </span>
      ),
    },
    {
      field: "selectedProducts",
      headerName: "APPLIES TO",
      minWidth: 170,
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <FiShoppingBag className="shrink-0 text-slate-400" size={16} />
          <span className="truncate">
            {params.row.selectedProducts
              ? String(params.row.selectedProducts)
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
                .join(", ") || "All products"
              : "All products"}
          </span>
        </div>
      ),
    },
    {
      field: "minAmount",
      headerName: "MIN. ORDER",
      minWidth: 130,
      flex: 0.7,
      renderCell: (params) => (
        <span className="text-sm font-medium text-slate-600">
          {params.row.minAmount != null
            ? `₦${params.row.minAmount.toLocaleString()}`
            : "No minimum"}
        </span>
      ),
    },
    {
      field: "actions",
      headerName: "ACTIONS",
      minWidth: 155,
      flex: 0.7,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className="flex items-center gap-1">
          <Button
            onClick={() => openEditModal(params.row.id)}
            title="Edit coupon"
            aria-label={`Edit ${params.row.name}`}
            sx={{
              minWidth: 36,
              width: 36,
              height: 36,
              borderRadius: "10px",
              color: "#0a2e5c",
              "&:hover": { backgroundColor: "#eff6ff" },
            }}
          >
            <FiEdit2 size={16} />
          </Button>

          <Button
            onClick={() => handleCopy(params.row.name)}
            title="Copy coupon code"
            aria-label={`Copy ${params.row.name}`}
            sx={{
              minWidth: 36,
              width: 36,
              height: 36,
              borderRadius: "10px",
              color: "#0a2e5c",
              "&:hover": { backgroundColor: "#eff6ff" },
            }}
          >
            <FiCopy size={16} />
          </Button>

          <Button
            onClick={() => setCouponToDelete(coupons.find((coupon) => coupon._id === params.row.id) || null)}
            disabled={deletingId === params.row.id}
            title="Delete coupon"
            aria-label={`Delete ${params.row.name}`}
            sx={{
              minWidth: 36,
              width: 36,
              height: 36,
              borderRadius: "10px",
              color: "#dc2626",
              "&:hover": { backgroundColor: "#fef2f2" },
              "&.Mui-disabled": { color: "#fca5a5" },
            }}
          >
            {deletingId === params.row.id ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-red-200 border-t-red-600" />
            ) : (
              <FiTrash2 size={16} />
            )}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/80 px-3 py-5 sm:px-5 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-[1600px] space-y-6">
        {/* Page heading */}
        <section className="relative overflow-hidden rounded-3xl bg-[#0a2e5c] p-5 text-white shadow-lg shadow-blue-950/10 sm:p-8">
          <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border-[35px] border-white/[0.06]" />
          <div className="pointer-events-none absolute -bottom-28 right-36 h-64 w-64 rounded-full bg-white/[0.04]" />

          <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-100">
                <FiTag size={14} />
                SHOP PROMOTIONS
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
                Discount codes
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100/80 sm:text-base">
                Create special offers, reward your customers, and encourage
                more purchases with discounts tailored to your products.
              </p>
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[#0a2e5c] shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-50 focus:outline-none focus:ring-4 focus:ring-white/20"
            >
              <FiPlus size={19} />
              Create coupon
            </button>
          </div>
        </section>

        {/* Statistics */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            title="Total coupons"
            value={isLoading ? "—" : totalCoupons.toLocaleString()}
            description="Coupons created for your shop"
            icon={<FiTag size={20} />}
            iconClass="bg-blue-50 text-[#0a2e5c]"
          />

          <StatCard
            title="Average discount"
            value={isLoading ? "—" : `${averageDiscount}%`}
            description="Average percentage per coupon"
            icon={<FiPercent size={20} />}
            iconClass="bg-emerald-50 text-emerald-600"
          />

          <StatCard
            title="Highest discount"
            value={isLoading ? "—" : `${highestDiscount}%`}
            description="Your biggest available offer"
            icon={<FiArrowUpRight size={20} />}
            iconClass="bg-orange-50 text-orange-600"
          />
        </section>

        {/* Coupon table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Your coupon codes
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View and manage the discounts you have created.
              </p>
            </div>

            <div className="relative w-full lg:max-w-xs">
              <FiSearch
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search coupon codes..."
                aria-label="Search coupon codes"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#0a2e5c] focus:bg-white focus:ring-4 focus:ring-blue-900/5"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="flex min-h-[320px] flex-col items-center justify-center gap-4">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-[#0a2e5c]" />
              <p className="text-sm text-slate-500">
                Loading your coupon codes...
              </p>
            </div>
          ) : rows.length === 0 ? (
            <div className="flex min-h-[350px] flex-col items-center justify-center px-5 py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-[#0a2e5c]">
                <FiTag size={29} />
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                No coupon codes yet
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                Create your first discount code to give customers an incentive
                to shop with you.
              </p>

              <button
                type="button"
                onClick={openCreateModal}
                className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-[#0a2e5c] px-5 text-sm font-semibold text-white transition hover:bg-[#123e75]"
              >
                <FiPlus size={17} />
                Create your first coupon
              </button>
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="flex min-h-[250px] flex-col items-center justify-center px-5 text-center">
              <FiSearch size={28} className="text-slate-300" />
              <h3 className="mt-3 font-bold text-slate-800">
                No matching coupons
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try another coupon name or product.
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
                rows={filteredRows}
                columns={columns}
                autoHeight
                disableRowSelectionOnClick
                pageSizeOptions={[5, 10, 25]}
                initialState={{
                  pagination: {
                    paginationModel: { pageSize: 10, page: 0 },
                  },
                }}
                getRowHeight={() => 76}
                sx={{
                  border: 0,
                  color: "#334155",
                  fontSize: "13px",
                  "& .MuiDataGrid-columnHeaders": {
                    backgroundColor: "#f8fafc",
                    borderBottom: "1px solid #e2e8f0",
                    minHeight: "52px !important",
                    maxHeight: "52px !important",
                  },
                  "& .MuiDataGrid-columnHeader": {
                    outline: "none !important",
                  },
                  "& .MuiDataGrid-columnHeaderTitle": {
                    fontSize: "10px",
                    fontWeight: 800,
                    letterSpacing: "0.07em",
                    color: "#64748b",
                  },
                  "& .MuiDataGrid-cell": {
                    display: "flex",
                    alignItems: "center",
                    borderBottom: "1px solid #f1f5f9",
                    outline: "none !important",
                    whiteSpace: "normal",
                  },
                  "& .MuiDataGrid-row:hover": {
                    backgroundColor: "#f8fafc",
                  },
                  "& .MuiDataGrid-footerContainer": {
                    borderTop: "1px solid #e2e8f0",
                    minHeight: 58,
                  },
                  "& .MuiTablePagination-root": {
                    color: "#64748b",
                    fontSize: "12px",
                  },
                  "& .MuiDataGrid-overlay": {
                    backgroundColor: "white",
                  },
                  "& .MuiDataGrid-virtualScroller": {
                    overflowX: "auto",
                  },
                }}
              />
            </div>
          )}

          {!isLoading && rows.length > 0 && (
            <div className="flex flex-col gap-2 border-t border-slate-100 px-4 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <span>
                Showing {filteredRows.length} of {rows.length} coupon
                {rows.length === 1 ? "" : "s"}
              </span>

              <span className="inline-flex items-center gap-1.5">
                <FiCheckCircle className="text-emerald-500" size={14} />
                Coupon management
              </span>
            </div>
          )}
        </section>
      </div>

      {/* Create coupon modal */}
      {open && (
        <div
          className="fixed inset-0 z-[20000] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSubmitting) {
              closeCouponModal();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-coupon-title"
            className="my-auto max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl shadow-slate-950/20"
          >
            {/* Modal header */}
            <div className="relative overflow-hidden bg-[#0a2e5c] px-5 py-6 text-white sm:px-8 sm:py-7">
              <div className="pointer-events-none absolute -right-8 -top-12 h-40 w-40 rounded-full border-[22px] border-white/[0.06]" />

              <button
                type="button"
                disabled={isSubmitting}
                onClick={closeCouponModal}
                aria-label="Close coupon editor"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-50 sm:right-6 sm:top-6"
              >
                <FiX size={19} />
              </button>

              <div className="relative flex items-start gap-4 pr-9">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
                  <FiTag size={24} />
                </div>

                <div>
                  <h2
                    id="create-coupon-title"
                    className="text-xl font-bold sm:text-2xl"
                  >
                    {editingCoupon ? "Edit coupon" : "Create a coupon"}
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-blue-100/80">
                    {editingCoupon ? "Update this discount code and its conditions." : "Set up a discount to encourage customers to buy."}
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-8">
              <div className="space-y-5">
                {/* Coupon name & discount side by side */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 gap-x-4 sm:gap-y-0">
                  {/* Coupon name */}
                  <div>
                    <label htmlFor="coupon-name" className={labelClass}>
                      Coupon code name <span className="text-red-500">*</span>
                    </label>

                    <input
                      id="coupon-name"
                      type="text"
                      required
                      maxLength={60}
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="e.g. WELCOME10"
                      className={inputClass}
                    />

                    <p className="mt-1.5 text-xs text-slate-400">
                      Choose a memorable name customers can recognize.
                    </p>
                  </div>

                  {/* Discount value */}
                  <div>
                    <label htmlFor="coupon-value" className={labelClass}>
                      Discount percentage{" "}
                      <span className="text-red-500">*</span>
                    </label>

                    <div className="relative mt-2">
                      <input
                        id="coupon-value"
                        type="number"
                        required
                        min="0.01"
                        max="100"
                        step="0.01"
                        value={value}
                        onChange={(event) => setValue(event.target.value)}
                        placeholder="Enter discount percentage"
                        className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#0a2e5c] focus:ring-4 focus:ring-blue-900/5"
                      />

                      <div className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl border-l border-slate-100 bg-slate-50 text-slate-500">
                        <FiPercent size={17} />
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-2">
                      {[5, 10, 20, 50].map((percentage) => (
                        <button
                          key={percentage}
                          type="button"
                          onClick={() => setValue(String(percentage))}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${value === String(percentage)
                            ? "border-[#0a2e5c] bg-blue-50 text-[#0a2e5c]"
                            : "border-slate-200 bg-white text-slate-500 hover:border-blue-200 hover:bg-slate-50"
                            }`}
                        >
                          {percentage}%
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Product selection */}
                <div>
                  <label htmlFor="coupon-product-search" className={labelClass}>
                    Apply coupon to
                  </label>

                  <div className="relative mt-2">
                    {/* Dropdown trigger */}
                    <button
                      type="button"
                      onClick={() => setProductDropdownOpen((prev) => !prev)}
                      aria-expanded={productDropdownOpen}
                      aria-haspopup="listbox"
                      className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3 text-left transition ${productDropdownOpen
                        ? "border-[#0a2e5c] ring-4 ring-blue-900/5"
                        : "border-slate-200 hover:border-slate-300"
                        }`}
                    >
                      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                        {selectedProducts.length === 0 ? (
                          <span className="text-sm text-slate-500">
                            All products
                          </span>
                        ) : (
                          <>
                            {selectedProducts.slice(0, 2).map((productName) => (
                              <span
                                key={productName}
                                className="inline-flex max-w-[200px] items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-[#0a2e5c]"
                              >
                                <span className="truncate">{productName}</span>

                                <span
                                  role="button"
                                  tabIndex={0}
                                  aria-label={`Remove ${productName}`}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setSelectedProducts((prev) =>
                                      prev.filter((name) => name !== productName)
                                    );
                                  }}
                                  onKeyDown={(event) => {
                                    if (event.key === "Enter" || event.key === " ") {
                                      event.preventDefault();
                                      event.stopPropagation();

                                      setSelectedProducts((prev) =>
                                        prev.filter((name) => name !== productName)
                                      );
                                    }
                                  }}
                                  className="shrink-0 cursor-pointer rounded-full hover:text-red-600"
                                >
                                  <FiX size={13} />
                                </span>
                              </span>
                            ))}

                            {selectedProducts.length > 2 && (
                              <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600">
                                +{selectedProducts.length - 2} more
                              </span>
                            )}
                          </>
                        )}
                      </div>

                      <FiChevronDown
                        size={18}
                        className={`shrink-0 text-slate-400 transition-transform ${productDropdownOpen ? "rotate-180" : ""
                          }`}
                      />
                    </button>

                    {/* Dropdown */}
                    {productDropdownOpen && (
                      <>
                        {/* Click outside to close */}
                        <div
                          className="fixed inset-0 z-30"
                          onClick={() => setProductDropdownOpen(false)}
                        />

                        <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">
                          {/* Search input */}
                          <div className="border-b border-slate-100 p-3">
                            <div className="relative">
                              <FiSearch
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                              />

                              <input
                                id="coupon-product-search"
                                type="text"
                                value={productSearch}
                                onChange={(event) =>
                                  setProductSearch(event.target.value)
                                }
                                placeholder="Search your products..."
                                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#0a2e5c] focus:bg-white"
                              />
                            </div>
                          </div>

                          <div className="max-h-64 overflow-y-auto p-2">
                            {/* All products option */}
                            <button
                              type="button"
                              role="option"
                              aria-selected={selectedProducts.length === 0}
                              onClick={() => {
                                setSelectedProducts([]);
                                setProductSearch("");
                                setProductDropdownOpen(false);
                              }}
                              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${selectedProducts.length === 0
                                ? "bg-blue-50"
                                : "hover:bg-slate-50"
                                }`}
                            >
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${selectedProducts.length === 0
                                  ? "border-[#0a2e5c] bg-[#0a2e5c] text-white"
                                  : "border-slate-300 bg-white"
                                  }`}
                              >
                                {selectedProducts.length === 0 && (
                                  <FiCheck size={13} />
                                )}
                              </span>

                              <span className="flex-1">
                                <span className="block text-sm font-semibold text-slate-800">
                                  All products
                                </span>
                                <span className="mt-0.5 block text-xs text-slate-500">
                                  Apply the coupon to every product
                                </span>
                              </span>
                            </button>

                            <div className="my-2 border-t border-slate-100" />

                            {/* Individual products */}
                            {sellerProducts.filter((product: any) =>
                              product.name
                                .toLowerCase()
                                .includes(productSearch.trim().toLowerCase())
                            ).length > 0 ? (
                              sellerProducts
                                .filter((product: any) =>
                                  product.name
                                    .toLowerCase()
                                    .includes(productSearch.trim().toLowerCase())
                                )
                                .map((product: any) => {
                                  const isSelected = selectedProducts.includes(
                                    product.name
                                  );

                                  return (
                                    <button
                                      key={product._id || product.name}
                                      type="button"
                                      role="option"
                                      aria-selected={isSelected}
                                      onClick={() => {
                                        setSelectedProducts((prev) =>
                                          isSelected
                                            ? prev.filter(
                                              (name) => name !== product.name
                                            )
                                            : [...prev, product.name]
                                        );
                                      }}
                                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${isSelected
                                        ? "bg-blue-50/70"
                                        : "hover:bg-slate-50"
                                        }`}
                                    >
                                      {/* Checkbox */}
                                      <span
                                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${isSelected
                                          ? "border-[#0a2e5c] bg-[#0a2e5c] text-white"
                                          : "border-slate-300 bg-white"
                                          }`}
                                      >
                                        {isSelected && <FiCheck size={13} />}
                                      </span>

                                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-700">
                                        {product.name}
                                      </span>

                                      {isSelected && (
                                        <FiCheck
                                          size={16}
                                          className="shrink-0 text-[#0a2e5c]"
                                        />
                                      )}
                                    </button>
                                  );
                                })
                            ) : (
                              <div className="px-3 py-8 text-center">
                                <FiSearch
                                  size={22}
                                  className="mx-auto text-slate-300"
                                />

                                <p className="mt-2 text-sm font-semibold text-slate-600">
                                  No products found
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                  Try another search term.
                                </p>
                              </div>
                            )}
                          </div>

                          {/* Dropdown footer */}
                          <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-4 py-3">
                            <span className="text-xs font-medium text-slate-500">
                              {selectedProducts.length === 0
                                ? "All products selected"
                                : `${selectedProducts.length} product${selectedProducts.length === 1 ? "" : "s"
                                } selected`}
                            </span>

                            <button
                              type="button"
                              onClick={() => {
                                setProductDropdownOpen(false);
                                setProductSearch("");
                              }}
                              className="rounded-lg bg-[#0a2e5c] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#123e75]"
                            >
                              Done
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  <p className="mt-1.5 text-xs text-slate-400">
                    Select one or more products, or choose all products.
                  </p>
                </div>

                {/* Minimum and maximum amounts */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="coupon-min" className={labelClass}>
                      Minimum order amount
                    </label>

                    <div className="relative mt-2">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                        ₦
                      </span>

                      <input
                        id="coupon-min"
                        type="number"
                        min="0"
                        step="0.01"
                        value={minAmount}
                        onChange={(event) =>
                          setMinAmount(event.target.value)
                        }
                        placeholder="0.00"
                        className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#0a2e5c] focus:ring-4 focus:ring-blue-900/5"
                      />
                    </div>

                    <p className="mt-1.5 text-xs text-slate-400">
                      Leave empty if there is no minimum.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="coupon-max" className={labelClass}>
                      Maximum order amount
                    </label>

                    <div className="relative mt-2">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                        ₦
                      </span>

                      <input
                        id="coupon-max"
                        type="number"
                        min="0"
                        step="0.01"
                        value={maxAmount}
                        onChange={(event) =>
                          setMaxAmount(event.target.value)
                        }
                        placeholder="No maximum"
                        className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#0a2e5c] focus:ring-4 focus:ring-blue-900/5"
                      />
                    </div>

                    <p className="mt-1.5 text-xs text-slate-400">
                      Leave empty if there is no maximum.
                    </p>
                  </div>
                </div>

                {/* Live preview */}
                <div className="overflow-hidden rounded-xl border border-dashed border-blue-200 bg-blue-50/60 p-3 sm:p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500">
                        Coupon preview
                      </p>
                      <p className="mt-0.5 break-all text-sm font-extrabold text-[#0a2e5c]">
                        {name.trim() || "YOUR-COUPON"}
                      </p>
                    </div>

                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-white text-[#0a2e5c] shadow-sm">
                      <span className="text-base font-extrabold leading-none">
                        {value && Number(value) > 0 ? value : "0"}%
                      </span>
                      <span className="mt-0.5 text-[8px] font-bold uppercase tracking-wider">
                        OFF
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-blue-100 pt-2 text-[10px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <FiShoppingBag size={11} />
                      {selectedProducts.length === 0
                        ? "All products"
                        : selectedProducts.join(", ")}
                    </span>

                    <span className="inline-flex items-center gap-1">
                      <FiClock size={11} />
                      {minAmount !== ""
                        ? `Min. ₦${Number(minAmount).toLocaleString()}`
                        : "No minimum"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Modal actions */}
              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={closeCouponModal}
                  className="h-12 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 sm:min-w-[120px]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#0a2e5c] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#123e75] disabled:cursor-not-allowed disabled:opacity-60 sm:min-w-[180px]"
                >
                  {isSubmitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      {editingCoupon ? "Saving changes..." : "Creating coupon..."}
                    </>
                  ) : (
                    <>
                      {editingCoupon ? <FiCheckCircle size={17} /> : <FiPlus size={17} />}
                      {editingCoupon ? "Save changes" : "Create coupon"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {couponToDelete && (
        <div
          className="fixed inset-0 z-[21000] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deletingId) setCouponToDelete(null);
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-coupon-title"
            aria-describedby="delete-coupon-description"
            className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            <div className="flex items-start gap-4 border-b border-slate-100 p-5 sm:p-6">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <FiAlertCircle size={24} />
              </span>
              <div className="min-w-0">
                <h2 id="delete-coupon-title" className="text-lg font-extrabold text-slate-900">Delete coupon code?</h2>
                <p id="delete-coupon-description" className="mt-1 break-all text-sm leading-6 text-slate-500">
                  Delete <strong className="text-slate-700">{couponToDelete.name}</strong>? Customers will no longer be able to use this code.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close delete confirmation"
                disabled={Boolean(deletingId)}
                onClick={() => setCouponToDelete(null)}
                className="ml-auto rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <FiX size={18} />
              </button>
            </div>

            <div className="flex flex-col-reverse gap-3 p-5 sm:flex-row sm:justify-end sm:p-6">
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={() => setCouponToDelete(null)}
                className="min-h-11 rounded-xl border border-slate-200 px-5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={() => void handleDelete(couponToDelete._id)}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-wait disabled:opacity-60"
              >
                {deletingId === couponToDelete._id ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                ) : null}
                {deletingId === couponToDelete._id ? "Deleting..." : "OK"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

type StatCardProps = {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
  iconClass: string;
};

function StatCard({
  title,
  value,
  description,
  icon,
  iconClass,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
            {value}
          </p>
        </div>

        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${iconClass}`}
        >
          {icon}
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        <p className="text-xs text-slate-500">{description}</p>
      </div>
    </div>
  );
}

export default ShopAllCoupouns;
