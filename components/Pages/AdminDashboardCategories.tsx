
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Button from "@mui/material/Button";
import { DataGrid } from "@mui/x-data-grid";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  AiOutlineDelete,
  AiOutlineEdit,
  AiOutlinePlus,
  AiOutlineAppstore,
  AiOutlinePicture,
  AiOutlineSearch,
} from "react-icons/ai";
import { RxCross1 } from "react-icons/rx";
import {
  createCategory,
  deleteCategory,
  getAllCategories,
  updateCategory,
} from "@/redux/actions/category";

const AdminDashboardCategories = () => {
  const dispatch: any = useDispatch();

  const { categories, isLoading, error, success, message } = useSelector(
    (state: any) => state.categories
  );

  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [title, setTitle] = useState("");
  const [subTitle, setSubTitle] = useState("");
  const [image, setImage] = useState<any>(null);
  const [imagePreview, setImagePreview] = useState<any>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    dispatch(getAllCategories());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch({ type: "clearErrors" });
    }

    if (success) {
      toast.success(message ?? "Done!");
      dispatch({ type: "clearMessages" });
      dispatch(getAllCategories());
      setOpenCreate(false);
      setOpenEdit(false);
      resetForm();
    }

    if (message && !success) {
      toast.success(message);
      dispatch({ type: "clearMessages" });
      dispatch(getAllCategories());
    }
  }, [dispatch, error, success, message]);

  const resetForm = () => {
    setTitle("");
    setSubTitle("");
    setImage(null);
    setImagePreview(null);
    setEditingId(null);
  };

  const closeModal = () => {
    setOpenCreate(false);
    setOpenEdit(false);
    resetForm();
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/jpg"].includes(file.type)) {
      toast.error("Please select a JPG or PNG image.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (reader.readyState === 2) {
        setImage(reader.result);
        setImagePreview(reader.result);
      }
    };

    reader.readAsDataURL(file);
  };

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error("Please enter a category title!");
      return;
    }

    dispatch(createCategory(title.trim(), subTitle.trim(), image));
  };

  const openEditModal = (category: any) => {
    setEditingId(category._id);
    setTitle(category.title ?? "");
    setSubTitle(category.subTitle ?? "");
    setImage(null);
    setImagePreview(category.image?.url ?? null);
    setOpenEdit(true);
  };

  const handleUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!editingId) return;

    if (!title.trim()) {
      toast.error("Please enter a category title!");
      return;
    }

    dispatch(updateCategory(editingId, title.trim(), subTitle.trim(), image));
  };

  const handleDelete = (id: string) => {
    if (!window.confirm("Are you sure you want to delete this category?")) {
      return;
    }

    dispatch(deleteCategory(id));
  };

  const filteredCategories = useMemo(() => {
    return (categories || []).filter((item: any) => {
      const query = search.toLowerCase();

      return (
        item.title?.toLowerCase().includes(query) ||
        item.subTitle?.toLowerCase().includes(query) ||
        item._id?.toLowerCase().includes(query)
      );
    });
  }, [categories, search]);

  const rows = useMemo(
    () =>
      filteredCategories.map((item: any) => ({
        id: item._id,
        title: item.title,
        subTitle: item.subTitle ?? "",
        image: item.image?.url ?? "",
        raw: item,
      })),
    [filteredCategories]
  );

  const columns: any[] = [
    {
      field: "title",
      headerName: "CATEGORY",
      minWidth: 190,
      flex: 1,
      renderCell: (params: any) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
            {params.row.image ? (
              <img
                src={params.row.image}
                alt={params.row.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <AiOutlinePicture className="text-xl text-slate-400" />
            )}
          </div>
          <span className="truncate font-semibold text-[#0a2e5c]">
            {params.value}
          </span>
        </div>
      ),
    },
    {
      field: "subTitle",
      headerName: "Sub Title",
      minWidth: 200,
      flex: 1,
      renderCell: (params: any) => (
        <span className="truncate text-sm text-slate-500">
          {params.value || "No sub title added"}
        </span>
      ),
    },
    {
      field: "id",
      headerName: "CATEGORY ID",
      minWidth: 150,
      flex: 0.8,
      renderCell: (params: any) => (
        <span className="font-mono text-xs text-slate-400">
          {String(params.value).slice(-10)}
        </span>
      ),
    },
    {
      field: "actions",
      headerName: "ACTIONS",
      minWidth: 120,
      sortable: false,
      filterable: false,
      align: "center",
      headerAlign: "center",
      renderCell: (params: any) => (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            title="Edit category"
            onClick={() => openEditModal(params.row.raw)}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c] transition hover:bg-[#0a2e5c] hover:text-white"
          >
            <AiOutlineEdit size={18} />
          </button>

          <button
            type="button"
            title="Delete category"
            onClick={() => handleDelete(params.row.id)}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-500 transition hover:bg-red-500 hover:text-white"
          >
            <AiOutlineDelete size={18} />
          </button>
        </div>
      ),
    },
  ];

  const CategoryModal = ({ mode }: { mode: "create" | "edit" }) => {
    const isEdit = mode === "edit";

    const modal = (
      <div
        className="fixed inset-0 z-[20000] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) closeModal();
        }}
      >
        <div className="my-auto w-full max-w-[540px] overflow-hidden rounded-3xl bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5 sm:px-8">
            <div>
              <div className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-[#ff5a1f]">
                Category Management
              </div>
              <h2 className="text-xl font-bold text-[#0a2e5c]">
                {isEdit ? "Edit Category" : "Create New Category"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {isEdit
                  ? "Update your category information."
                  : "Add a new category to organize your products."}
              </p>
            </div>

            <button
              type="button"
              onClick={closeModal}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-red-50 hover:text-red-500"
            >
              <RxCross1 size={18} />
            </button>
          </div>

          <form
            onSubmit={isEdit ? handleUpdate : handleCreate}
            className="space-y-5 px-6 py-6 sm:px-8"
          >
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Category Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Electronics, Fashion, Home & Living"
                required
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#0a2e5c] focus:bg-white focus:ring-4 focus:ring-blue-50"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Sub Title
              </label>
              <input
                type="text"
                value={subTitle}
                onChange={(e) => setSubTitle(e.target.value)}
                placeholder="Add category sub title (optional)"
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#0a2e5c] focus:bg-white focus:ring-4 focus:ring-blue-50"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Category Image
              </label>

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-5 text-center transition hover:border-[#ff5a1f] hover:bg-orange-50/30">
                {imagePreview ? (
                  <div className="mb-3 h-28 w-28 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <img
                      src={imagePreview}
                      alt="Category preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-[#ff5a1f]">
                    <AiOutlinePicture size={28} />
                  </div>
                )}

                <span className="text-sm font-semibold text-[#0a2e5c]">
                  {imagePreview ? "Change category image" : "Upload category image"}
                </span>
                <span className="mt-1 text-xs text-slate-400">
                  JPG or PNG format
                </span>

                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              {isEdit && (
                <p className="mt-2 text-xs text-slate-400">
                  Leave the image unchanged if you want to keep the existing one.
                </p>
              )}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
              <Button
                type="button"
                onClick={closeModal}
                variant="outlined"
                sx={{
                  minHeight: 46,
                  borderRadius: "12px",
                  borderColor: "#e2e8f0",
                  color: "#475569",
                  textTransform: "none",
                  fontWeight: 600,
                  "&:hover": { borderColor: "#94a3b8", background: "#f8fafc" },
                }}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                variant="contained"
                sx={{
                  minHeight: 46,
                  borderRadius: "12px",
                  backgroundColor: "#ff5a1f",
                  textTransform: "none",
                  fontWeight: 700,
                  boxShadow: "none",
                  "&:hover": {
                    backgroundColor: "#e94b15",
                    boxShadow: "none",
                  },
                }}
              >
                {isEdit ? "Save Changes" : "Create Category"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    );

    return typeof document === "undefined" ? null : createPortal(modal, document.body);
  };

  return (
    <div className="w-full min-w-0 space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#ff5a1f]">
            <span className="h-2 w-2 rounded-full bg-[#ff5a1f]" />
            Admin Management
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0a2e5c] sm:text-3xl">
            Categories
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage and organize the categories available on your marketplace.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetForm();
            setOpenCreate(true);
          }}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#ff5a1f] px-5 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:bg-[#ed4d17]"
        >
          <AiOutlinePlus size={19} />
          Create Category
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c]">
            <AiOutlineAppstore size={25} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">
              Total Categories
            </p>
            <h3 className="mt-1 text-2xl font-bold text-[#0a2e5c]">
              {categories?.length ?? 0}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-[#ff5a1f]">
            <AiOutlinePicture size={25} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">
              Categories With Images
            </p>
            <h3 className="mt-1 text-2xl font-bold text-[#0a2e5c]">
              {categories?.filter((item: any) => item.image?.url).length ?? 0}
            </h3>
          </div>
        </div>
      </div>

      {/* Categories table */}
      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-[#0a2e5c]">
              All Categories
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              View, edit or remove your marketplace categories.
            </p>
          </div>

          <div className="relative w-full sm:max-w-[300px]">
            <AiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-lg text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition focus:border-[#0a2e5c] focus:bg-white focus:ring-4 focus:ring-blue-50"
            />
          </div>
        </div>

        <div className="w-full min-w-0">
          <DataGrid
            rows={rows}
            columns={columns}
            loading={isLoading}
            autoHeight
            initialState={{
              pagination: { paginationModel: { pageSize: 10 } },
            }}
            pageSizeOptions={[10, 20, 50]}
            disableRowSelectionOnClick
            sx={{
              border: 0,
              minWidth: 0,
              "& .MuiDataGrid-columnHeaders": {
                backgroundColor: "#f8fafc",
                borderBottom: "1px solid #e2e8f0",
                color: "#64748b",
                fontSize: "11px",
                fontWeight: 800,
                letterSpacing: "0.06em",
              },
              "& .MuiDataGrid-columnHeaderTitle": {
                fontWeight: 800,
              },
              "& .MuiDataGrid-cell": {
                borderBottom: "1px solid #f1f5f9",
                color: "#334155",
                fontSize: "13px",
                outline: "none",
              },
              "& .MuiDataGrid-row:hover": {
                backgroundColor: "#f8fafc",
              },
              "& .MuiDataGrid-footerContainer": {
                borderTop: "1px solid #e2e8f0",
              },
              "& .MuiDataGrid-columnSeparator": {
                display: "none",
              },
              "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within": {
                outline: "none",
              },
              "& .MuiDataGrid-virtualScroller": {
                overflowX: "auto",
              },
            }}
          />
        </div>

        {!isLoading && rows.length === 0 && (
          <div className="px-5 py-12 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <AiOutlineAppstore size={28} />
            </div>
            <h3 className="font-semibold text-[#0a2e5c]">
              {search ? "No matching categories" : "No categories yet"}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {search
                ? "Try another search term."
                : "Create your first category to get started."}
            </p>
          </div>
        )}
      </section>

      {openCreate && <CategoryModal mode="create" />}
      {openEdit && <CategoryModal mode="edit" />}
    </div>
  );
};

export default AdminDashboardCategories;
