"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Button from "@mui/material/Button";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import {
  AiOutlineDelete,
  AiOutlineEdit,
  AiOutlineEye,
  AiOutlineSearch,
  AiOutlineShopping,
  AiOutlineInbox,
  AiOutlineCheckCircle,
  AiOutlineReload,
} from "react-icons/ai";

import Link from "@/lib/router-compat";
import { toast } from "react-toastify";
import {
  getAllProductsShop,
  deleteProduct,
} from "@/redux/actions/product";

const BRAND = "#0a2e5c";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const ShopAllProducts = () => {
  const dispatch: any = useDispatch();

  const { products = [], isLoading } = useSelector(
    (state: any) => state.products
  );

  const { seller } = useSelector((state: any) => state.seller);

  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [productToDelete, setProductToDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const fetchProducts = useCallback(() => {
    if (seller?._id) {
      dispatch(getAllProductsShop(seller._id));
    }
  }, [dispatch, seller?._id]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const productList = useMemo(
    () => (Array.isArray(products) ? products : []),
    [products]
  );

  const totalProducts = productList.length;

  const totalStock = productList.reduce(
    (total: number, product: any) =>
      total + Math.max(0, Number(product.stock) || 0),
    0
  );

  const totalSold = productList.reduce(
    (total: number, product: any) =>
      total + Math.max(0, Number(product.sold_out) || 0),
    0
  );

  const outOfStock = productList.filter(
    (product: any) => Number(product.stock) <= 0
  ).length;

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return productList;

    return productList.filter((product: any) => {
      const name = String(product.name || "").toLowerCase();
      const id = String(product._id || "").toLowerCase();

      return name.includes(term) || id.includes(term);
    });
  }, [productList, search]);

  const handleDelete = async (id: string) => {
    try {
      setDeletingId(id);

      const result = await dispatch(deleteProduct(id));

      toast.success(result?.message || "Product deleted successfully.");

      // Refresh the list through Redux instead of reloading the page.
      if (seller?._id) {
        await dispatch(getAllProductsShop(seller._id));
      }
    } catch (error) {
      console.error("Unable to delete product:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to delete product. Please try again."
      );
    } finally {
      setDeletingId(null);
      setProductToDelete(null);
    }
  };

  const columns: GridColDef[] = [
    {
      field: "serial",
      headerName: "S/N",
      width: 75,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <span className="font-medium text-slate-400">
          {filteredProducts.findIndex(
            (product: any) => product._id === params.row.id
          ) + 1}
        </span>
      ),
    },
    {
      field: "id",
      headerName: "Product ID",
      minWidth: 150,
      flex: 0.9,
      renderCell: (params) => (
        <span
          className="truncate font-mono text-xs text-slate-500"
          title={params.value}
        >
          {params.value}
        </span>
      ),
    },
    {
      field: "name",
      headerName: "Product",
      minWidth: 200,
      flex: 1.5,
      renderCell: (params) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c]">
            <AiOutlineShopping size={19} />
          </div>

          <div className="min-w-0">
            <p className="truncate font-semibold text-slate-700">
              {params.value || "Unnamed product"}
            </p>
          </div>
        </div>
      ),
    },
    {
      field: "price",
      headerName: "Price",
      minWidth: 120,
      flex: 0.7,
      renderCell: (params) => (
        <span className="font-semibold text-slate-700">
          {params.value}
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
        const stock = Number(params.value) || 0;

        const stockClass =
          stock <= 0
            ? "bg-red-50 text-red-600"
            : stock <= 5
              ? "bg-amber-50 text-amber-700"
              : "bg-emerald-50 text-emerald-700";

        const stockLabel =
          stock <= 0 ? "Out of stock" : stock <= 5 ? "Low stock" : "In stock";

        return (
          <span
            title={stockLabel}
            className={`inline-flex h-8 min-w-10 items-center justify-center rounded-full px-3 text-sm font-bold tabular-nums ${stockClass}`}
          >
            {stock}
          </span>
        );
      },
    },
    {
      field: "sold",
      headerName: "Units Sold",
      minWidth: 110,
      flex: 0.65,
      renderCell: (params) => (
        <span className="font-medium text-slate-600">
          {Number(params.value) || 0}
        </span>
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 170,
      sortable: false,
      filterable: false,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => (
        <div className="flex h-full items-center justify-center gap-2">
          <Link href={`/product/${params.row.id}`}>
            <Button
              aria-label={`Preview ${params.row.name}`}
              title="Preview product"
              sx={{
                minWidth: 36,
                width: 36,
                height: 36,
                borderRadius: "10px",
                color: BRAND,
                backgroundColor: "#eff6ff",
                "&:hover": { backgroundColor: "#dbeafe" },
              }}
            >
              <AiOutlineEye size={18} />
            </Button>
          </Link>
          <Link href={`/dashboard-edit-product/${params.row.id}`}>
            <Button
              aria-label={`Edit ${params.row.name}`}
              title="Edit product"
              sx={{
                minWidth: 36,
                width: 36,
                height: 36,
                borderRadius: "10px",
                color: "#7c3aed",
                backgroundColor: "#f5f3ff",
                "&:hover": { backgroundColor: "#ede9fe" },
              }}
            >
              <AiOutlineEdit size={18} />
            </Button>
          </Link>
          <Button
            aria-label={`Delete ${params.row.name}`}
            title="Delete product"
            disabled={deletingId === params.row.id}
            onClick={() =>
              setProductToDelete({
                id: params.row.id,
                name: params.row.name || "this product",
              })
            }
            sx={{
              minWidth: 36,
              width: 36,
              height: 36,
              borderRadius: "10px",
              color: "#dc2626",
              backgroundColor: "#fef2f2",
              "&:hover": { backgroundColor: "#fee2e2" },
              "&.Mui-disabled": { color: "#fca5a5" },
            }}
          >
            {deletingId === params.row.id ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-red-200 border-t-red-600" />
            ) : (
              <AiOutlineDelete size={18} />
            )}
          </Button>
        </div>
      ),
    },
  ];

  const rows = filteredProducts.map((item: any) => ({
    id: item._id,
    name: item.name,
    price: formatCurrency(item.discountPrice),
    stock: Number(item.stock) || 0,
    sold: Number(item.sold_out) || 0,
  }));

  const summaryCards = [
    {
      label: "Total Products",
      value: totalProducts,
      icon: <AiOutlineShopping size={22} />,
      iconBg: "bg-blue-50 text-blue-700",
      description: "Products in your store",
    },
    {
      label: "Available Stock",
      value: totalStock.toLocaleString(),
      icon: <AiOutlineInbox size={22} />,
      iconBg: "bg-violet-50 text-violet-700",
      description: "Units currently in stock",
    },
    {
      label: "Units Sold",
      value: totalSold.toLocaleString(),
      icon: <AiOutlineCheckCircle size={22} />,
      iconBg: "bg-emerald-50 text-emerald-700",
      description: "Recorded units sold",
    },
    {
      label: "Out of Stock",
      value: outOfStock,
      icon: <AiOutlineInbox size={22} />,
      iconBg: "bg-red-50 text-red-600",
      description: "Products needing restock",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7fb] px-3 py-5 sm:px-5 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-[1600px] space-y-6">
        {/* Page heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-slate-400">
              <span>Seller Dashboard</span>
              <span>/</span>
              <span className="text-[#0a2e5c]">Products</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#0a2e5c] sm:text-3xl">
              My Products
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage your listings, monitor inventory, and keep track of sales.
            </p>
          </div>

          <Button
            onClick={fetchProducts}
            disabled={isLoading}
            startIcon={<AiOutlineReload />}
            sx={{
              alignSelf: "flex-start",
              borderRadius: "12px",
              padding: "10px 16px",
              textTransform: "none",
              fontWeight: 600,
              color: BRAND,
              border: "1px solid #dbe3ef",
              backgroundColor: "#fff",
              "&:hover": { backgroundColor: "#f8fafc" },
            }}
          >
            Refresh Products
          </Button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {card.label}
                  </p>
                  <p className="mt-3 text-3xl font-bold tracking-tight text-[#0a2e5c]">
                    {card.value}
                  </p>
                </div>

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.iconBg}`}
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

        {/* Products table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 px-4 py-5 sm:px-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Product Inventory
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredProducts.length}{" "}
                {filteredProducts.length === 1 ? "product" : "products"} found
              </p>
            </div>

            <div className="relative w-full md:max-w-sm">
              <AiOutlineSearch
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                size={19}
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by product name or ID..."
                aria-label="Search products"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#0a2e5c] focus:bg-white focus:ring-4 focus:ring-blue-50"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-[#0a2e5c]" />
              <p className="text-sm text-slate-500">
                Loading your products...
              </p>
            </div>
          ) : (
            <div className="w-full">
              <DataGrid
                rows={rows}
                columns={columns}
                autoHeight
                initialState={{
                  pagination: {
                    paginationModel: { pageSize: 10, page: 0 },
                  },
                }}
                pageSizeOptions={[10, 25, 50]}
                disableRowSelectionOnClick
                slots={{
                  noRowsOverlay: () => (
                    <div className="flex h-full min-h-[200px] flex-col items-center justify-center px-4 text-center">
                      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#0a2e5c]">
                        <AiOutlineShopping size={27} />
                      </div>
                      <p className="font-semibold text-slate-700">
                        {search
                          ? "No matching products"
                          : "No products yet"}
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        {search
                          ? "Try another product name or ID."
                          : "Your product listings will appear here."}
                      </p>
                    </div>
                  ),
                }}
                sx={{
                  border: 0,
                  color: "#334155",
                  fontSize: "13px",
                  "& .MuiDataGrid-columnHeaders": {
                    backgroundColor: "#f8fafc",
                    borderBottom: "1px solid #e2e8f0",
                  },
                  "& .MuiDataGrid-columnHeaderTitle": {
                    fontWeight: 700,
                    color: "#475569",
                  },
                  "& .MuiDataGrid-cell": {
                    borderColor: "#f1f5f9",
                    display: "flex",
                    alignItems: "center",
                  },
                  "& .MuiDataGrid-row:hover": {
                    backgroundColor: "#f8fafc",
                  },
                  "& .MuiDataGrid-footerContainer": {
                    borderTop: "1px solid #e2e8f0",
                  },
                  "& .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus":
                  {
                    outline: "none",
                  },
                  "& .MuiDataGrid-columnSeparator": {
                    color: "#e2e8f0",
                  },
                }}
              />
            </div>
          )}
        </section>

        <p className="px-1 text-xs text-slate-400">
          Keep your stock quantities updated to help prevent unexpected
          out-of-stock listings.
        </p>
      </div>

      {productToDelete && (
        <div
          className="fixed inset-0 z-[1400] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget && !deletingId) {
              setProductToDelete(null);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape" && !deletingId) {
              setProductToDelete(null);
            }
          }}
          tabIndex={-1}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-product-title"
            aria-describedby="delete-product-description"
            className="w-full max-w-[650px] overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-[0_25px_80px_rgba(15,23,42,0.25)]"
          >
            {/* TOP ACCENT */}
            <div className="h-1.5 w-full bg-gradient-to-r from-red-400 via-red-500 to-rose-600" />

            <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr]">

              {/* LEFT SIDE */}
              <div className="flex flex-col items-center justify-center bg-red-50/60 p-6 text-center">
                <div className="relative flex h-[76px] w-[76px] items-center justify-center rounded-full bg-white shadow-sm">
                  <div className="absolute inset-2 rounded-full border border-red-100" />
                  <AiOutlineDelete
                    size={34}
                    className="relative text-red-600"
                  />
                </div>

                <p className="mt-4 text-xs font-extrabold uppercase tracking-widest text-red-500">
                  Delete product
                </p>

                <p className="mt-2 w-full break-words text-sm font-bold text-slate-800">
                  {productToDelete.name}
                </p>

                <span className="mt-3 rounded-full bg-red-100 px-3 py-1 text-[10px] font-bold text-red-600">
                  Permanent action
                </span>
              </div>

              {/* RIGHT SIDE */}
              <div className="p-6 sm:p-7">

                <h2
                  id="delete-product-title"
                  className="text-xl font-extrabold tracking-tight text-slate-900"
                >
                  Are you sure?
                </h2>

                <p
                  id="delete-product-description"
                  className="mt-2 text-sm leading-6 text-slate-500"
                >
                  You are about to permanently remove this product from your shop.
                  This action cannot be undone.
                </p>

                {/* WARNING NOTE */}
                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-100 bg-amber-50 p-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                    <span className="text-xs font-extrabold">!</span>
                  </span>

                  <p className="text-xs leading-5 text-amber-800">
                    Deleting this product may affect its availability in your shop.
                    Please make sure you have selected the correct product.
                  </p>
                </div>

                {/* ACTION BUTTONS */}
                <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <Button
                    onClick={() => setProductToDelete(null)}
                    disabled={Boolean(deletingId)}
                    variant="outlined"
                    fullWidth
                    sx={{
                      minHeight: "46px",
                      borderRadius: "12px",
                      borderColor: "#E2E8F0",
                      color: "#475569",
                      textTransform: "none",
                      fontSize: "14px",
                      fontWeight: 700,
                      boxShadow: "none",
                      "&:hover": {
                        borderColor: "#CBD5E1",
                        backgroundColor: "#F8FAFC",
                      },
                    }}
                  >
                    Cancel
                  </Button>

                  <Button
                    onClick={() => handleDelete(productToDelete.id)}
                    disabled={Boolean(deletingId)}
                    variant="contained"
                    fullWidth
                    startIcon={
                      deletingId ? (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      ) : (
                        <AiOutlineDelete size={18} />
                      )
                    }
                    sx={{
                      minHeight: "46px",
                      borderRadius: "12px",
                      backgroundColor: "#DC2626",
                      color: "#FFFFFF",
                      textTransform: "none",
                      fontSize: "14px",
                      fontWeight: 700,
                      boxShadow: "0 4px 12px rgba(220,38,38,0.18)",
                      "&:hover": {
                        backgroundColor: "#B91C1C",
                        boxShadow: "0 6px 16px rgba(220,38,38,0.25)",
                      },
                      "&.Mui-disabled": {
                        backgroundColor: "#FCA5A5",
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    {deletingId ? "Deleting..." : "Yes, delete"}
                  </Button>
                </div>

                <p className="mt-5 text-right text-[11px] font-medium text-slate-400">
                  Product management · Pshop
                </p>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default ShopAllProducts;
