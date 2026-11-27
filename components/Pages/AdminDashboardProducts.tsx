"use client";

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Button from "@mui/material/Button";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { AiOutlineEye } from "react-icons/ai";
import {
  FiBox,
  FiPackage,
  FiTrendingUp,
  FiAlertCircle,
  FiRefreshCw,
  FiSearch,
} from "react-icons/fi";

import Link from "@/lib/router-compat";
import { server } from "@/lib/server";

// ---- Admin / All Products ----

interface Product {
  _id: string;
  name: string;
  discountPrice?: number;
  price?: number;
  stock?: number;
  sold_out?: number;
}

const AdminDashboardProducts = () => {
  const [data, setData] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchText, setSearchText] = useState("");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${server}/product/admin-all-products`,
        { withCredentials: true }
      );

      setData(response.data.products || []);
    } catch (err) {
      console.error("Failed to fetch products:", err);
      setError("Unable to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // ---- Summary statistics ----

  const totalProducts = data.length;

  const totalStock = data.reduce(
    (total, product) => total + Number(product.stock || 0),
    0
  );

  const totalSold = data.reduce(
    (total, product) => total + Number(product.sold_out || 0),
    0
  );

  const lowStockProducts = data.filter(
    (product) => Number(product.stock || 0) > 0 &&
      Number(product.stock || 0) <= 5
  ).length;

  // ---- Filter products ----

  const filteredProducts = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    if (!query) return data;

    return data.filter(
      (product) =>
        product.name?.toLowerCase().includes(query) ||
        product._id?.toLowerCase().includes(query)
    );
  }, [data, searchText]);

  // ---- Table rows ----

  const rows = useMemo(
    () =>
      filteredProducts.map((product, index) => ({
        id: product._id,
        serialNumber: index + 1,
        productId: product._id,
        name: product.name,
        price: Number(product.discountPrice ?? product.price ?? 0),
        stock: Number(product.stock || 0),
        sold: Number(product.sold_out || 0),
      })),
    [filteredProducts]
  );

  // ---- Table columns ----

  const columns: GridColDef[] = [
    {
      field: "serialNumber",
      headerName: "S/N",
      width: 75,
      sortable: false,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => (
        <span className="font-semibold text-slate-500">
          {String(params.value).padStart(2, "0")}
        </span>
      ),
    },
    {
      field: "productId",
      headerName: "Product ID",
      minWidth: 200,
      flex: 0.9,
      renderCell: (params) => (
        <span
          title={params.value}
          className="font-mono text-xs text-slate-500"
        >
          {String(params.value).length > 18
            ? `${String(params.value).slice(0, 18)}...`
            : params.value}
        </span>
      ),
    },
    {
      field: "name",
      headerName: "Product Name",
      minWidth: 200,
      flex: 1.5,
      renderCell: (params) => (
        <span
            title={params.value}
            className="truncate font-semibold text-slate-700"
          >
            {params.value || "Unnamed product"}
          </span>
      ),
    },
    {
      field: "price",
      headerName: "Price",
      minWidth: 120,
      flex: 0.7,
      renderCell: (params) => (
        <span className="font-bold text-[#0a2e5c]">
          US$ {Number(params.value).toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </span>
      ),
    },
    {
      field: "stock",
      headerName: "Stock",
      minWidth: 115,
      flex: 0.65,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => {
        const stock = Number(params.value);

        let badgeClass =
          "bg-emerald-50 text-emerald-700 ring-emerald-200";
        let label = "In stock";

        if (stock <= 0) {
          badgeClass = "bg-red-50 text-red-700 ring-red-200";
          label = "Out of stock";
        } else if (stock <= 5) {
          badgeClass = "bg-amber-50 text-amber-700 ring-amber-200";
          label = "Low stock";
        }

        return (
          <div className="flex h-full w-full items-center justify-center gap-2 whitespace-nowrap">
            <span
              className={`inline-flex min-w-8 items-center justify-center rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${badgeClass}`}
            >
              {stock}
            </span>
          </div>
        );
      },
    },
    {
      field: "sold",
      headerName: "Units Sold",
      minWidth: 110,
      flex: 0.65,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => (
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-bold text-blue-700">
          <FiTrendingUp size={14} />
          {Number(params.value).toLocaleString()}
        </span>
      ),
    },
    {
      field: "actions",
      headerName: "Action",
      minWidth: 115,
      flex: 0.65,
      sortable: false,
      filterable: false,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => (
        <Link href={`/product/${params.row.id}`}>
          <Button
            variant="contained"
            size="small"
            startIcon={<AiOutlineEye size={17} />}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              fontSize: "12px",
              borderRadius: "10px",
              padding: "7px 12px",
              backgroundColor: "#0a2e5c",
              boxShadow: "none",
              "&:hover": {
                backgroundColor: "#164b89",
                boxShadow: "0 4px 12px rgba(10,46,92,0.18)",
              },
            }}
          >
            Preview
          </Button>
        </Link>
      ),
    },
  ];

  // ---- Summary card component ----

  const StatCard = ({
    title,
    value,
    subtitle,
    icon,
    iconClass,
  }: {
    title: string;
    value: string | number;
    subtitle: string;
    icon: React.ReactNode;
    iconClass: string;
  }) => (
    <div className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>

          <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0a2e5c] sm:text-3xl">
            {value}
          </h3>

          <p className="mt-2 text-xs leading-5 text-slate-400">
            {subtitle}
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

  // ---- Page ----

  return (
    <div className="min-h-screen min-w-0 bg-[#f5f7fb]">
      <div className="mx-auto w-full max-w-[1800px] space-y-6 p-4 sm:p-6 lg:p-8">
        {/* Page heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              Administration
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-[#0a2e5c] sm:text-3xl">
              Product Management
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Manage your marketplace inventory, monitor stock levels, and
              review product performance from one place.
            </p>
          </div>

          <Button
            onClick={fetchProducts}
            disabled={loading}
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
            {loading ? "Refreshing..." : "Refresh Products"}
          </Button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Products"
            value={totalProducts.toLocaleString()}
            subtitle="Products currently listed"
            icon={<FiBox size={23} />}
            iconClass="bg-blue-50 text-blue-700"
          />

          <StatCard
            title="Total Stock"
            value={totalStock.toLocaleString()}
            subtitle="Units available across products"
            icon={<FiPackage size={23} />}
            iconClass="bg-violet-50 text-violet-700"
          />

          <StatCard
            title="Units Sold"
            value={totalSold.toLocaleString()}
            subtitle="Total reported product sales"
            icon={<FiTrendingUp size={23} />}
            iconClass="bg-emerald-50 text-emerald-700"
          />

          <StatCard
            title="Low Stock Items"
            value={lowStockProducts.toLocaleString()}
            subtitle="Products with 1–5 units remaining"
            icon={<FiAlertCircle size={23} />}
            iconClass="bg-amber-50 text-amber-700"
          />
        </div>

        {/* Products table */}
        <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          {/* Table header */}
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-extrabold text-[#0a2e5c] sm:text-xl">
                  All Products
                </h2>

                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                  {filteredProducts.length}{" "}
                  {filteredProducts.length === 1 ? "product" : "products"}
                </span>
              </div>

              <p className="mt-1.5 text-sm text-slate-500">
                View product details, pricing, inventory, and sales.
              </p>
            </div>

            {/* Search */}
            <div className="relative w-full lg:max-w-sm">
              <FiSearch
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search product name or ID..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
              />
            </div>
          </div>

          {/* Error state */}
          {error && (
            <div className="m-5 flex flex-col gap-3 rounded-xl border border-red-100 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-medium text-red-700">{error}</p>

              <Button
                onClick={fetchProducts}
                size="small"
                sx={{ textTransform: "none", fontWeight: 700 }}
              >
                Try Again
              </Button>
            </div>
          )}

          {/* Data grid */}
          <div className="w-full px-3 pb-4 sm:px-5 sm:pb-5">
            <DataGrid
              rows={rows}
              columns={columns}
              loading={loading}
              autoHeight
              rowHeight={76}
              disableRowSelectionOnClick
              pageSizeOptions={[10, 25, 50]}
              initialState={{
                pagination: {
                  paginationModel: { pageSize: 10, page: 0 },
                },
              }}
              slots={{
                noRowsOverlay: () => (
                  <div className="flex h-full min-h-[180px] flex-col items-center justify-center px-4 text-center">
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                      <FiPackage size={26} />
                    </div>

                    <p className="font-semibold text-slate-700">
                      {searchText
                        ? "No matching products found"
                        : "No products available"}
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      {searchText
                        ? "Try another product name or ID."
                        : "Products will appear here when they are available."}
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

                "& .MuiDataGrid-columnHeader": {
                  outline: "none",
                },

                "& .MuiDataGrid-columnHeaderTitle": {
                  fontWeight: 800,
                  fontSize: "11px",
                  color: "#64748b",
                  textTransform: "uppercase",
                  letterSpacing: "0.07em",
                },

                "& .MuiDataGrid-cell": {
                  borderBottom: "1px solid #f1f5f9",
                  outline: "none",
                  fontSize: "13px",
                  alignItems: "center",
                },

                "& .MuiDataGrid-row": {
                  transition: "background-color 0.2s ease",
                  minHeight: "76px !important",
                  maxHeight: "76px !important",
                },

                "& .MuiDataGrid-row:hover": {
                  backgroundColor: "#f8fbff",
                },

                "& .MuiDataGrid-row.Mui-selected": {
                  backgroundColor: "#eff6ff",
                },

                "& .MuiDataGrid-row.Mui-selected:hover": {
                  backgroundColor: "#eff6ff",
                },

                "& .MuiDataGrid-footerContainer": {
                  borderTop: "1px solid #e8eef5",
                  marginTop: "8px",
                },

                "& .MuiTablePagination-root": {
                  color: "#64748b",
                  fontSize: "12px",
                },

                "& .MuiDataGrid-virtualScroller": {
                  overflowX: "auto",
                },

                "& .MuiDataGrid-cell:focus-within": {
                  outline: "none",
                },

                "& .MuiDataGrid-overlay": {
                  backgroundColor: "#ffffff",
                },
              }}
            />
          </div>

          {/* Footer */}
          <div className="flex flex-col gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Showing{" "}
              <span className="font-bold text-slate-700">
                {filteredProducts.length}
              </span>{" "}
              of{" "}
              <span className="font-bold text-slate-700">
                {totalProducts}
              </span>{" "}
              products
            </p>

            <p className="text-xs text-slate-400">
              Pshop Admin Dashboard
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminDashboardProducts;
