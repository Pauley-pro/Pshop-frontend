"use client";

import React from "react";
import Button from "@mui/material/Button"
import { DataGrid } from "@mui/x-data-grid";
import { useEffect, useState } from "react";
import { AiOutlineDelete, AiOutlineEdit } from "react-icons/ai";
import { RxCross1 } from "react-icons/rx";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import Loader from "@components/Layout/Loader";
import styles from "@/styles/styles";


// ---- Admin/AllCategories ----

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

  const handleImageChange = (e: any) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.readyState === 2) {
        setImage(reader.result);
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreate = (e: any) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Please enter a category title!");
      return;
    }
    dispatch(createCategory(title.trim(), subTitle, image));
  };

  const openEditModal = (category: any) => {
    setEditingId(category._id);
    setTitle(category.title ?? "");
    setSubTitle(category.subTitle ?? "");
    setImage(null);
    setImagePreview(category.image?.url ?? null);
    setOpenEdit(true);
  };

  const handleUpdate = (e: any) => {
    e.preventDefault();
    if (!editingId) return;
    if (!title.trim()) {
      toast.error("Please enter a category title!");
      return;
    }
    dispatch(updateCategory(editingId, title.trim(), subTitle, image));
  };

  const handleDelete = (id: string) => {
    if (!window.confirm("Delete this category?")) return;
    dispatch(deleteCategory(id));
  };

  const columns: any[] = [
    { field: "id", headerName: "Category ID", minWidth: 150, flex: 0.7 },
    {
      field: "title",
      headerName: "Title",
      minWidth: 180,
      flex: 1,
    },
    {
      field: "subTitle",
      headerName: "Sub Title",
      minWidth: 180,
      flex: 1,
    },
    {
      field: "image",
      headerName: "Image",
      minWidth: 100,
      flex: 0.6,
      sortable: false,
      renderCell: (params: any) => {
        return params.row.image ? (
          <img
            src={params.row.image}
            alt=""
            className="w-[50px] h-[50px] object-cover rounded"
          />
        ) : (
          <span className="text-gray-400 text-sm">—</span>
        );
      },
    },
    {
      field: "Edit",
      headerName: "",
      minWidth: 80,
      flex: 0.5,
      sortable: false,
      renderCell: (params: any) => {
        return (
          <Button onClick={() => openEditModal(params.row.raw)}>
            <AiOutlineEdit size={20} />
          </Button>
        );
      },
    },
    {
      field: "Delete",
      headerName: "",
      minWidth: 80,
      flex: 0.5,
      sortable: false,
      renderCell: (params: any) => {
        return (
          <Button onClick={() => handleDelete(params.id)}>
            <AiOutlineDelete size={20} />
          </Button>
        );
      },
    },
  ];

  const row: any[] = [];
  categories &&
    categories.forEach((item: any) => {
      row.push({
        id: item._id,
        title: item.title,
        subTitle: item.subTitle ?? "",
        image: item.image?.url ?? "",
        raw: item,
      });
    });

  return (
    <>
      {isLoading ? (
        <Loader />
      ) : (
        <div className="mx-auto min-w-0 w-full max-w-[1600px] bg-[#f5f7fb] p-4 sm:p-6 lg:p-8">
          <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="flex w-full items-center justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-6">
            <div>
              <h1 className="text-xl font-bold text-[#0a2e5c]">Categories</h1>
              <p className="mt-1 text-sm text-slate-500">Organize products into marketplace categories.</p>
            </div>
            <div
              className={`${styles.button} !w-auto !px-4 !rounded-[4px] text-white`}
              onClick={() => {
                resetForm();
                setOpenCreate(true);
              }}
            >
              <span className="text-white">Create Category</span>
            </div>
          </div>
          <DataGrid
            rows={row}
            columns={columns}
            initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
            pageSizeOptions={[10]}
            disableRowSelectionOnClick
            autoHeight
          />
          </section>

          {/* create modal */}
          {openCreate && (
            <div className="w-full fixed top-0 left-0 bg-[#0000004b] z-[20000] h-screen flex items-center justify-center">
              <div className="w-[90%] 800px:w-[40%] bg-white shadow rounded-md p-4">
                <div className="w-full flex justify-end">
                  <RxCross1
                    size={25}
                    className="cursor-pointer"
                    onClick={() => {
                      setOpenCreate(false);
                      resetForm();
                    }}
                  />
                </div>
                <h5 className="text-[22px] text-center font-semibold">
                  Create Category
                </h5>
                <form onSubmit={handleCreate}>
                  <div className="mt-2">
                    <label className="pb-2">
                      Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={title}
                      className="mt-2 appearance-none block w-full px-3 h-[35px] border border-gray-300 rounded-[3px] placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Enter category title"
                    />
                  </div>
                  <div className="mt-2">
                    <label className="pb-2">Sub Title</label>
                    <input
                      type="text"
                      value={subTitle}
                      className="mt-2 appearance-none block w-full px-3 h-[35px] border border-gray-300 rounded-[3px] placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      onChange={(e) => setSubTitle(e.target.value)}
                      placeholder="Optional short description"
                    />
                  </div>
                  <div className="mt-2">
                    <label className="pb-2">Image (optional)</label>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png"
                      onChange={handleImageChange}
                      className="mt-2 block w-full text-sm"
                    />
                    {imagePreview && (
                      <img
                        src={imagePreview}
                        alt=""
                        className="w-[120px] h-[120px] object-cover mt-2 rounded"
                      />
                    )}
                  </div>
                  <div
                    className={`${styles.button} mt-4 !h-[42px] text-white cursor-pointer`}
                    onClick={handleCreate as any}
                  >
                    Create
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* edit modal */}
          {openEdit && (
            <div className="w-full fixed top-0 left-0 bg-[#0000004b] z-[20000] h-screen flex items-center justify-center">
              <div className="w-[90%] 800px:w-[40%] bg-white shadow rounded-md p-4">
                <div className="w-full flex justify-end">
                  <RxCross1
                    size={25}
                    className="cursor-pointer"
                    onClick={() => {
                      setOpenEdit(false);
                      resetForm();
                    }}
                  />
                </div>
                <h5 className="text-[22px] text-center font-semibold">
                  Edit Category
                </h5>
                <form onSubmit={handleUpdate}>
                  <div className="mt-2">
                    <label className="pb-2">
                      Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={title}
                      className="mt-2 appearance-none block w-full px-3 h-[35px] border border-gray-300 rounded-[3px] placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </div>
                  <div className="mt-2">
                    <label className="pb-2">Sub Title</label>
                    <input
                      type="text"
                      value={subTitle}
                      className="mt-2 appearance-none block w-full px-3 h-[35px] border border-gray-300 rounded-[3px] placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      onChange={(e) => setSubTitle(e.target.value)}
                    />
                  </div>
                  <div className="mt-2">
                    <label className="pb-2">Image (leave empty to keep)</label>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png"
                      onChange={handleImageChange}
                      className="mt-2 block w-full text-sm"
                    />
                    {imagePreview && (
                      <img
                        src={imagePreview}
                        alt=""
                        className="w-[120px] h-[120px] object-cover mt-2 rounded"
                      />
                    )}
                  </div>
                  <div
                    className={`${styles.button} mt-4 !h-[42px] text-white cursor-pointer`}
                    onClick={handleUpdate as any}
                  >
                    Save Changes
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default AdminDashboardCategories;
