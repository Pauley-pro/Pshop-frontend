"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import Button from "@mui/material/Button";
import {
  AiOutlineArrowLeft,
  AiOutlineArrowRight,
  AiOutlineCheck,
  AiOutlineCheckCircle,
  AiOutlineAppstore,
  AiOutlineDollar,
  AiOutlineCloudUpload,
  AiOutlineDelete,
  AiOutlineFileImage,
  AiOutlineInfoCircle,
  AiOutlineInbox,
  AiOutlinePlus,
  AiOutlineShopping,
} from "react-icons/ai";
import { BsBoxSeam, BsStars } from "react-icons/bs";
import { toast } from "react-toastify";

import Link, { useNavigate, useParams } from "@/lib/router-compat";
import { server } from "@/lib/server";
import { useCategoryOptions } from "@/lib/useCategoryOptions";
import {
  MAX_PRODUCT_IMAGE_SIZE,
  MAX_PRODUCT_IMAGES,
  optimizeProductImage,
} from "@/lib/productImages";

type EditableImage = {
  id: string;
  preview: string;
  file?: File;
  existing?: { public_id: string; url: string };
};

const inputClass =
  "mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#0a2e5c] focus:ring-4 focus:ring-blue-50";
const labelClass = "block text-sm font-semibold text-slate-700";
const formatCurrency = (value: string | number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const STEPS = [
  { number: 1, title: "Basic Information", description: "Review product details", icon: <AiOutlineAppstore size={19} /> },
  { number: 2, title: "Pricing & Stock", description: "Update prices and inventory", icon: <AiOutlineDollar size={19} /> },
  { number: 3, title: "Product Images", description: "Review current photos", icon: <AiOutlineFileImage size={19} /> },
  { number: 4, title: "Review & Save", description: "Check updates before saving", icon: <AiOutlineCheckCircle size={19} /> },
];

const ShopEditProduct = () => {
  const params = useParams<{ id: string }>();
  const productId = params.id;
  const navigate = useNavigate();
  const { seller } = useSelector((state: any) => state.seller);
  const categories = useCategoryOptions();

  const [product, setProduct] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [step, setStep] = useState(1);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [images, setImages] = useState<EditableImage[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlsRef = useRef<Set<string>>(new Set());

  useEffect(
    () => () => {
      previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrlsRef.current.clear();
    },
    []
  );

  useEffect(() => {
    if (!productId || !seller?._id) return;

    let active = true;
    setIsLoading(true);
    axios
      .get(`${server}/product/get-shop-product/${productId}`, {
        withCredentials: true,
      })
      .then(({ data }) => {
        if (active) {
          setProduct(data.product);
          setImages(
            (data.product.images || []).map((image: any, index: number) => ({
              id: image.public_id || `${image.url}-${index}`,
              preview: image.url,
              existing: image,
            }))
          );
        }
      })
      .catch((error) => {
        if (!active) return;
        toast.error(
          error?.response?.data?.message || "Unable to load this product."
        );
        setProduct(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId, seller?._id]);

  const categoryOptions = useMemo(() => {
    const options = categories.map((category: any) => category.title);
    if (product?.category && !options.includes(product.category)) {
      options.unshift(product.category);
    }
    return options;
  }, [categories, product?.category]);

  const updateField = (field: string, value: string) => {
    setProduct((current: any) => ({ ...current, [field]: value }));
    setFormErrors((current) => ({ ...current, [field]: "" }));
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;

    const remainingSlots = MAX_PRODUCT_IMAGES - images.length;
    if (remainingSlots <= 0) {
      toast.error(`You can upload a maximum of ${MAX_PRODUCT_IMAGES} images.`);
      return;
    }

    const accepted: EditableImage[] = [];
    for (const file of files) {
      if (accepted.length >= remainingSlots) {
        toast.warning(`You can upload a maximum of ${MAX_PRODUCT_IMAGES} images.`);
        break;
      }
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not a supported image file.`);
        continue;
      }
      if (file.size > MAX_PRODUCT_IMAGE_SIZE) {
        toast.error(`${file.name} exceeds the 5 MB image limit.`);
        continue;
      }

      const preview = URL.createObjectURL(file);
      previewUrlsRef.current.add(preview);
      accepted.push({
        id: `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`,
        preview,
        file,
      });
    }

    if (accepted.length) {
      setImages((current) => [...current, ...accepted]);
      setFormErrors((current) => ({ ...current, images: "" }));
    }
  };

  const removeImage = (imageId: string) => {
    const image = images.find((item) => item.id === imageId);
    if (image?.file) {
      URL.revokeObjectURL(image.preview);
      previewUrlsRef.current.delete(image.preview);
    }
    const remaining = images.filter((item) => item.id !== imageId);
    setImages(remaining);
    if (remaining.length) {
      setFormErrors((errors) => ({ ...errors, images: "" }));
    }
  };

  const validateStep = (currentStep: number) => {
    const errors: Record<string, string> = {};
    if (currentStep === 1) {
      if (product.name.trim().length < 3) {
        errors.name = "Product name must contain at least 3 characters.";
      }
      if (!product.category) errors.category = "Please select a product category.";
      if (product.description.trim().length < 10) {
        errors.description = "Description must contain at least 10 characters.";
      }
    }
    if (currentStep === 2) {
      const original = Number(product.originalPrice);
      const selling = Number(product.discountPrice);
      const quantity = Number(product.stock);
      if (!Number.isFinite(original) || original <= 0) {
        errors.originalPrice = "Enter a valid original price greater than zero.";
      }
      if (!Number.isFinite(selling) || selling <= 0 || selling > original) {
        errors.discountPrice = "Enter a selling price between zero and the original price.";
      }
      if (!Number.isInteger(quantity) || quantity < 0) {
        errors.stock = "Enter a valid whole-number stock quantity.";
      }
    }
    if (currentStep === 3 && images.length === 0) {
      errors.images = "Keep at least one product image.";
    }
    setFormErrors((current) => ({ ...current, ...errors }));
    return Object.keys(errors).length === 0;
  };

  const goToNextStep = () => {
    if (validateStep(step)) setStep((current) => Math.min(current + 1, STEPS.length));
  };

  const goToPreviousStep = () => setStep((current) => Math.max(current - 1, 1));

  const handleSaveChanges = async () => {
    if (!product || isSaving) return;

    // This handler is only connected to the final review step's save button.
    if (step !== STEPS.length) return;
    for (const currentStep of [1, 2, 3]) {
      if (!validateStep(currentStep)) {
        setStep(currentStep);
        return;
      }
    }

    const originalPrice = Number(product.originalPrice);
    const discountPrice = Number(product.discountPrice);
    const stock = Number(product.stock);
    if (
      product.name.trim().length < 3 ||
      product.description.trim().length < 10 ||
      !product.category ||
      !Number.isFinite(originalPrice) ||
      originalPrice <= 0 ||
      !Number.isFinite(discountPrice) ||
      discountPrice < 0 ||
      discountPrice > originalPrice ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      toast.error("Check the product details, prices, and stock quantity.");
      return;
    }

    setIsSaving(true);
    try {
      const imagePayload: Array<string | { public_id: string; url: string }> = [];
      for (const image of images) {
        imagePayload.push(
          image.file ? await optimizeProductImage(image.file) : image.existing!
        );
      }
      const encodedImageBytes = imagePayload.reduce(
        (total, image) =>
          total + (typeof image === "string" ? image.length : 0),
        0
      );
      if (encodedImageBytes > 6_000_000) {
        throw new Error("The optimized images are too large. Remove an image or choose smaller files.");
      }

      const { data } = await axios.put(
        `${server}/product/update-shop-product/${productId}`,
        {
          name: product.name,
          description: product.description,
          category: product.category,
          tags: product.tags || "",
          originalPrice,
          discountPrice,
          stock,
          images: imagePayload,
        },
        { withCredentials: true }
      );
      toast.success(data.message || "Product updated successfully.");
      navigate("/dashboard-products");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Unable to update this product."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const renderError = (field: string) =>
    formErrors[field] ? (
      <p className="mt-2 text-xs font-medium text-red-600">{formErrors[field]}</p>
    ) : null;

  const discountPercentage =
    Number(product?.originalPrice) > 0
      ? Math.max(
          0,
          Math.round(
            ((Number(product.originalPrice) - Number(product.discountPrice)) /
              Number(product.originalPrice)) *
              100
          )
        )
      : 0;

  return (
    <div className="min-h-screen bg-[#f5f7fb] px-3 py-5 sm:px-5 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-slate-400">
              <span>Seller Dashboard</span><span>/</span>
              <span className="text-[#0a2e5c]">Edit Product</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0a2e5c] sm:text-3xl">
              Edit Product
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Update your listing through the same guided steps used to create a product.
            </p>
          </div>
          <Link href="/dashboard-products">
            <Button
              variant="outlined"
              startIcon={<AiOutlineArrowLeft />}
              sx={{
                borderRadius: "12px", borderColor: "#dbe3ef", color: "#0a2e5c",
                backgroundColor: "#fff", textTransform: "none", fontWeight: 700,
                px: 2, py: 1.1,
              }}
            >
              All Products
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="flex min-h-72 items-center justify-center rounded-2xl border border-slate-100 bg-white">
            <span className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-[#0a2e5c]" />
          </div>
        ) : !product ? (
          <section className="rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm">
            <AiOutlineShopping className="mx-auto text-slate-300" size={36} />
            <p className="mt-3 font-semibold text-slate-700">Product unavailable</p>
            <p className="mt-1 text-sm text-slate-500">
              This product may have been removed or may not belong to your shop.
            </p>
          </section>
        ) : (
          <>
            <div className="mb-6 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-800">
                    Step {step} of {STEPS.length}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {STEPS[step - 1].description}
                  </p>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#0a2e5c]">
                  {Math.round((step / STEPS.length) * 100)}% complete
                </span>
              </div>
              <div className="mb-6 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-[#0a2e5c] transition-all duration-500"
                  style={{ width: `${(step / STEPS.length) * 100}%` }}
                />
              </div>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {STEPS.map((item) => {
                  const complete = item.number < step;
                  const active = item.number === step;
                  return (
                    <button
                      key={item.number}
                      type="button"
                      onClick={() => complete && setStep(item.number)}
                      disabled={item.number >= step || isSaving}
                      className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition sm:p-4 ${
                        active
                          ? "border-blue-200 bg-blue-50"
                          : complete
                            ? "border-emerald-100 bg-emerald-50/50"
                            : "border-slate-100 bg-white"
                      }`}
                    >
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${active ? "bg-[#0a2e5c] text-white" : complete ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-400"}`}>
                        {complete ? <AiOutlineCheck size={18} /> : item.icon}
                      </span>
                      <span className="min-w-0">
                        <span className={`block truncate text-xs font-bold sm:text-sm ${active || complete ? "text-[#0a2e5c]" : "text-slate-500"}`}>
                          {item.title}
                        </span>
                        <span className="mt-1 hidden text-[11px] text-slate-400 sm:block">
                          {complete ? "Completed" : active ? "In progress" : `Step ${item.number}`}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
                {step === 1 && (
                  <div className="p-5 sm:p-8 lg:p-10">
                    <div className="mb-8 flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-[#0a2e5c]">
                        <AiOutlineAppstore size={24} />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-slate-800">Basic Information</h2>
                        <p className="mt-1 text-sm leading-6 text-slate-500">
                          Update the details customers use to understand your product.
                        </p>
                      </div>
                    </div>
                    <div className="space-y-6">
                      <div>
                        <label htmlFor="edit-name" className={labelClass}>Product Name <span className="text-red-500">*</span></label>
                        <input id="edit-name" type="text" maxLength={120} value={product.name || ""} onChange={(event) => updateField("name", event.target.value)} className={inputClass} />
                        {renderError("name")}
                      </div>
                      <div>
                        <label htmlFor="edit-category" className={labelClass}>Product Category <span className="text-red-500">*</span></label>
                        <select id="edit-category" value={product.category || ""} onChange={(event) => updateField("category", event.target.value)} className={inputClass}>
                          <option value="">Choose a category</option>
                          {categoryOptions.map((category: string) => <option value={category} key={category}>{category}</option>)}
                        </select>
                        {renderError("category")}
                      </div>
                      <div>
                        <label htmlFor="edit-description" className={labelClass}>Product Description <span className="text-red-500">*</span></label>
                        <textarea id="edit-description" rows={6} maxLength={5000} value={product.description || ""} onChange={(event) => updateField("description", event.target.value)} className={`${inputClass} resize-y`} />
                        <div className="mt-2 flex justify-between gap-3">
                          {renderError("description")}
                          <span className="ml-auto text-xs text-slate-400">{(product.description || "").length}/5000</span>
                        </div>
                      </div>
                      <div>
                        <label htmlFor="edit-tags" className={labelClass}>Product Tags <span className="font-normal text-slate-400">(Optional)</span></label>
                        <input id="edit-tags" type="text" value={product.tags || ""} onChange={(event) => updateField("tags", event.target.value)} className={inputClass} placeholder="e.g. electronics, wireless, accessories" />
                        <p className="mt-2 text-xs leading-5 text-slate-400">Separate multiple tags with commas.</p>
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="p-5 sm:p-8 lg:p-10">
                    <div className="mb-8 flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700"><AiOutlineDollar size={25} /></div>
                      <div><h2 className="text-xl font-bold text-slate-800">Pricing & Inventory</h2><p className="mt-1 text-sm leading-6 text-slate-500">Adjust the product price and available quantity.</p></div>
                    </div>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      {[
                        { field: "originalPrice", label: "Original Price (USD)", description: "The regular price before any discount.", min: "0.01" },
                        { field: "discountPrice", label: "Selling Price (USD)", description: "The price customers will pay.", min: "0.01" },
                      ].map((price) => (
                        <div key={price.field}>
                          <label htmlFor={`edit-${price.field}`} className={labelClass}>{price.label} <span className="text-red-500">*</span></label>
                          <div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">$</span><input id={`edit-${price.field}`} type="number" min={price.min} step="0.01" value={product[price.field] ?? ""} onChange={(event) => updateField(price.field, event.target.value)} className={`${inputClass} pl-9`} /></div>
                          {renderError(price.field)}<p className="mt-2 text-xs text-slate-400">{price.description}</p>
                        </div>
                      ))}
                      <div className="md:col-span-2">
                        <label htmlFor="edit-stock" className={labelClass}>Available Stock <span className="text-red-500">*</span></label>
                        <div className="relative"><BsBoxSeam className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><input id="edit-stock" type="number" min="0" step="1" value={product.stock ?? ""} onChange={(event) => updateField("stock", event.target.value)} className={`${inputClass} pl-11`} /></div>
                        {renderError("stock")}<p className="mt-2 text-xs text-slate-400">Enter 0 if the product is currently out of stock.</p>
                      </div>
                    </div>
                    {Number(product.originalPrice) > 0 && Number(product.discountPrice) > 0 && (
                      <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50/60 p-5">
                        <div className="flex items-center gap-2 text-sm font-bold text-[#0a2e5c]"><BsStars size={17} />Pricing Preview</div>
                        <div className="mt-4 flex flex-wrap items-center gap-3">
                          <span className="text-2xl font-bold text-[#0a2e5c]">{formatCurrency(product.discountPrice)}</span>
                          {Number(product.originalPrice) >= Number(product.discountPrice) && <span className="text-sm text-slate-400 line-through">{formatCurrency(product.originalPrice)}</span>}
                          {discountPercentage > 0 && <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">{discountPercentage}% OFF</span>}
                        </div>
                        {formErrors.discountPrice && <p className="mt-3 text-xs font-medium text-red-600">{formErrors.discountPrice}</p>}
                      </div>
                    )}
                  </div>
                )}

                {step === 3 && (
                  <div className="p-5 sm:p-8 lg:p-10">
                    <div className="mb-8 flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-700"><AiOutlineFileImage size={25} /></div>
                      <div><h2 className="text-xl font-bold text-slate-800">Product Images</h2><p className="mt-1 text-sm leading-6 text-slate-500">Remove existing photos, add new ones, or replace a photo by removing it and uploading a new one.</p></div>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageChange}
                      className="hidden"
                      aria-label="Add or replace product images"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={images.length >= MAX_PRODUCT_IMAGES}
                      className="group flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-5 py-8 text-center transition hover:border-[#0a2e5c] hover:bg-blue-50/40 disabled:cursor-not-allowed disabled:opacity-60 sm:py-10"
                    >
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-[#0a2e5c] transition group-hover:scale-105">
                        <AiOutlineCloudUpload size={29} />
                      </div>
                      <h3 className="mt-4 font-bold text-slate-800">Add product images</h3>
                      <p className="mt-2 text-sm text-slate-500">Choose clear product photos. New images are optimized before upload.</p>
                      <span className="mt-4 rounded-xl bg-[#0a2e5c] px-5 py-2.5 text-sm font-semibold text-white">Browse Images</span>
                      <p className="mt-3 text-xs text-slate-400">Maximum {MAX_PRODUCT_IMAGES} images · 5 MB each before automatic optimization</p>
                    </button>

                    <div className="mt-6 flex items-center justify-between gap-3">
                      <h3 className="font-bold text-slate-800">Product Images</h3>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{images.length}/{MAX_PRODUCT_IMAGES}</span>
                    </div>
                    {renderError("images")}

                    {images.length > 0 ? (
                      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                        {images.map((image, index) => (
                          <div key={image.id} className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white">
                            <div className="relative">
                              <img src={image.preview} alt={`Product image ${index + 1}`} className="h-36 w-full object-cover sm:h-40" />
                              {index === 0 && <span className="absolute left-2 top-2 rounded-lg bg-[#0a2e5c] px-2.5 py-1 text-[10px] font-bold text-white shadow">COVER IMAGE</span>}
                              <button type="button" onClick={() => removeImage(image.id)} aria-label={`Remove product image ${index + 1}`} className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white/95 text-red-600 shadow-sm transition hover:bg-red-50">
                                <AiOutlineDelete size={17} />
                              </button>
                            </div>
                            <p className="truncate px-3 py-2 text-xs text-slate-500">{image.file?.name || `Current image ${index + 1}`}</p>
                          </div>
                        ))}
                        {images.length < MAX_PRODUCT_IMAGES && (
                          <button type="button" onClick={() => fileInputRef.current?.click()} className="flex min-h-[170px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 text-slate-500 transition hover:border-[#0a2e5c] hover:text-[#0a2e5c]">
                            <AiOutlinePlus size={25} /><span className="mt-2 text-xs font-semibold">Add another</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="mt-5 rounded-2xl border border-slate-100 bg-white px-5 py-8 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400"><AiOutlineInbox size={25} /></div>
                        <p className="mt-3 text-sm font-semibold text-slate-700">No images selected</p>
                        <p className="mt-1 text-xs text-slate-400">Add at least one image to continue.</p>
                      </div>
                    )}
                    <div className="mt-5 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
                      <AiOutlineInfoCircle className="mt-0.5 shrink-0 text-[#0a2e5c]" size={19} />
                      <p className="text-xs leading-5 text-slate-600">Removed images are deleted from the product listing when you save. New images are optimized in your browser before they are sent.</p>
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div className="p-5 sm:p-8 lg:p-10">
                    <div className="mb-8 flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700"><AiOutlineCheckCircle size={25} /></div>
                      <div><h2 className="text-xl font-bold text-slate-800">Review Your Changes</h2><p className="mt-1 text-sm leading-6 text-slate-500">Your updates are saved only when you click Save Changes below.</p></div>
                    </div>
                    <div className="overflow-hidden rounded-2xl border border-slate-200">
                      <div className="flex flex-col gap-5 bg-slate-50 p-5 sm:flex-row sm:p-6">
                        <div className="grid w-full shrink-0 grid-cols-2 content-start gap-3 sm:w-80 sm:grid-cols-3">
                          {images.length > 0 ? images.map((image, index) => (
                            <div key={image.id} className="relative aspect-square w-full self-start overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                              <img src={image.preview} alt={`${product.name} image ${index + 1}`} className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 hover:scale-105" />
                              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 to-transparent px-2 pb-2 pt-6">
                                <span className="text-[10px] font-bold uppercase tracking-wide text-white">
                                  {index === 0 ? "Cover image" : `Image ${index + 1}`}
                                </span>
                              </div>
                            </div>
                          )) : (
                            <div className="col-span-2 flex aspect-square items-center justify-center self-start rounded-xl border border-slate-200 bg-white text-slate-300 sm:col-span-3"><AiOutlineShopping size={42} /></div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-[#0a2e5c]">{product.category}</span>
                          <h3 className="mt-3 break-words text-xl font-bold text-slate-800">{product.name}</h3>
                          <p className="mt-2 line-clamp-4 whitespace-pre-wrap break-words text-sm leading-6 text-slate-500">{product.description}</p>
                          {product.tags?.trim() && <div className="mt-3 flex flex-wrap gap-2">{product.tags.split(",").map((tag: string, index: number) => tag.trim() && <span key={`${tag}-${index}`} className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-500">#{tag.trim()}</span>)}</div>}
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-px border-t border-slate-200 bg-slate-200 sm:grid-cols-3">
                        <div className="bg-white p-5"><p className="text-xs font-medium text-slate-400">Selling Price</p><p className="mt-2 text-xl font-bold text-[#0a2e5c]">{formatCurrency(product.discountPrice)}</p></div>
                        <div className="bg-white p-5"><p className="text-xs font-medium text-slate-400">Original Price</p><p className="mt-2 text-xl font-bold text-slate-700">{formatCurrency(product.originalPrice)}</p></div>
                        <div className="bg-white p-5"><p className="text-xs font-medium text-slate-400">Available Stock</p><p className="mt-2 text-xl font-bold text-slate-700">{Number(product.stock).toLocaleString()}<span className="ml-1 text-sm font-normal text-slate-400">units</span></p></div>
                      </div>
                    </div>
                    <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5">
                      <h3 className="font-bold text-emerald-900">Ready to save?</h3>
                      <div className="mt-4 space-y-3">
                        {[`Product name: ${product.name}`, `Category: ${product.category}`, `Selling price: ${formatCurrency(product.discountPrice)}`, `${images.length} product image${images.length === 1 ? "" : "s"} selected`].map((item) => <div key={item} className="flex items-start gap-2 text-sm text-emerald-800"><AiOutlineCheckCircle size={18} className="mt-0.5 shrink-0" /><span className="break-words">{item}</span></div>)}
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                  <button type="button" onClick={() => step === 1 ? navigate("/dashboard-products") : goToPreviousStep()} disabled={isSaving} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50">
                    <AiOutlineArrowLeft size={17} />{step === 1 ? "Cancel" : "Previous Step"}
                  </button>
                  <div className="flex items-center justify-center gap-2 text-xs text-slate-400"><AiOutlineCheckCircle size={16} className="text-emerald-500" />Your changes stay here until you save</div>
                  {step < STEPS.length ? (
                    <button type="button" onClick={goToNextStep} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a2e5c] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#123d73]">Continue<AiOutlineArrowRight size={17} /></button>
                  ) : (
                    <button type="button" onClick={handleSaveChanges} disabled={isSaving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a2e5c] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#123d73] disabled:cursor-not-allowed disabled:opacity-60">
                      {isSaving ? "Saving Changes…" : <><AiOutlineCheckCircle size={18} />Save Changes</>}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
          <AiOutlineInfoCircle className="mt-0.5 shrink-0 text-[#0a2e5c]" size={19} />
          <p className="text-xs leading-5 text-slate-600"><span className="font-bold text-[#0a2e5c]">Seller tip: </span>Review product details, pricing, stock, and photos before saving your changes.</p>
        </div>
      </div>
    </div>
  );
};

export default ShopEditProduct;
