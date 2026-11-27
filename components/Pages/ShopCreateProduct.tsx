"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "@/lib/router-compat";
import {
  AiOutlineArrowLeft,
  AiOutlineArrowRight,
  AiOutlineCheck,
  AiOutlineCheckCircle,
  AiOutlineCloudUpload,
  AiOutlineDelete,
  AiOutlineFileImage,
  AiOutlineInbox,
  AiOutlineInfoCircle,
  AiOutlineLoading3Quarters,
  AiOutlinePlus,
  AiOutlineShopping,
  AiOutlineTag,
  AiOutlineDollar,
  AiOutlineAppstore,
} from "react-icons/ai";
import { BsBoxSeam, BsStars } from "react-icons/bs";
import { toast } from "react-toastify";

import { createProduct } from "@/redux/actions/product";
import { useCategoryOptions } from "@/lib/useCategoryOptions";
import {
  MAX_PRODUCT_IMAGE_SIZE,
  MAX_PRODUCT_IMAGES,
  optimizeProductImage,
} from "@/lib/productImages";

const BRAND = "#0a2e5c";
const MAX_IMAGES = MAX_PRODUCT_IMAGES;
const MAX_IMAGE_SIZE = MAX_PRODUCT_IMAGE_SIZE;

const STEPS = [
  {
    number: 1,
    title: "Basic Information",
    description: "Tell us about your product",
    icon: <AiOutlineInfoCircle size={19} />,
  },
  {
    number: 2,
    title: "Pricing & Stock",
    description: "Set prices and inventory",
    icon: <AiOutlineDollar size={19} />,
  },
  {
    number: 3,
    title: "Product Images",
    description: "Showcase your product",
    icon: <AiOutlineFileImage size={19} />,
  },
  {
    number: 4,
    title: "Review & Publish",
    description: "Check everything before publishing",
    icon: <AiOutlineCheckCircle size={19} />,
  },
];

const inputClass =
  "mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#0a2e5c] focus:ring-4 focus:ring-blue-50";

const labelClass = "block text-sm font-semibold text-slate-700";

const formatCurrency = (value: string | number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

type ProductImage = {
  id: string;
  file: File;
  preview: string;
};

const ShopCreateProduct = () => {
  const dispatch: any = useDispatch();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { seller } = useSelector((state: any) => state.seller);
  const { success, error, isLoading } = useSelector(
    (state: any) => state.products
  );

  const categoryOptions = useCategoryOptions();

  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");

  const [originalPrice, setOriginalPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [stock, setStock] = useState("");

  const [images, setImages] = useState<ProductImage[]>([]);

  const [submitted, setSubmitted] = useState(false);
  const [createdSuccessfully, setCreatedSuccessfully] = useState(false);

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const categoryList = useMemo(
    () => (Array.isArray(categoryOptions) ? categoryOptions : []),
    [categoryOptions]
  );

  useEffect(() => {
    if (!submitted) return;

    if (error) {
      toast.error(
        typeof error === "string"
          ? error
          : "Unable to create product. Please try again."
      );
      setSubmitted(false);
      setIsSubmitting(false);
    }
  }, [error, submitted]);

  useEffect(() => {
    if (!submitted || !success || createdSuccessfully) return;

    setCreatedSuccessfully(true);
    setIsSubmitting(false);
    toast.success("Product created successfully!");

    // Avoid reloading the entire application.
    navigate("/dashboard-products");
  }, [success, submitted, createdSuccessfully, navigate]);

  useEffect(() => {
    return () => {
      images.forEach((image) => URL.revokeObjectURL(image.preview));
    };
    // Revoke the object URLs on unmount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearFieldError = (field: string) => {
    setFormErrors((previous) => {
      const updated = { ...previous };
      delete updated[field];
      return updated;
    });
  };

  const validateStep = (currentStep: number) => {
    const errors: Record<string, string> = {};

    if (currentStep === 1) {
      if (!name.trim()) {
        errors.name = "Product name is required.";
      } else if (name.trim().length < 3) {
        errors.name = "Product name must contain at least 3 characters.";
      }

      if (!category || category === "Choose a category") {
        errors.category = "Please select a product category.";
      }

      if (!description.trim()) {
        errors.description = "Product description is required.";
      } else if (description.trim().length < 10) {
        errors.description =
          "Please provide a description of at least 10 characters.";
      }
    }

    if (currentStep === 2) {
      const original = Number(originalPrice);
      const discounted = Number(discountPrice);
      const quantity = Number(stock);

      if (originalPrice === "" || !Number.isFinite(original) || original <= 0) {
        errors.originalPrice = "Enter a valid original price greater than zero.";
      }

      if (
        discountPrice === "" ||
        !Number.isFinite(discounted) ||
        discounted <= 0
      ) {
        errors.discountPrice =
          "Enter a valid selling price greater than zero.";
      }

      if (
        originalPrice !== "" &&
        discountPrice !== "" &&
        Number.isFinite(original) &&
        Number.isFinite(discounted) &&
        original > 0 &&
        discounted > original
      ) {
        errors.discountPrice =
          "The selling price cannot exceed the original price.";
      }

      if (
        stock === "" ||
        !Number.isInteger(quantity) ||
        quantity < 0
      ) {
        errors.stock = "Enter a valid whole-number stock quantity.";
      }
    }

    if (currentStep === 3 && images.length === 0) {
      errors.images = "Upload at least one product image.";
    }

    setFormErrors((previous) => {
      const updated = { ...previous };

      // Only replace errors associated with the step being validated.
      const fieldsByStep: Record<number, string[]> = {
        1: ["name", "category", "description"],
        2: ["originalPrice", "discountPrice", "stock"],
        3: ["images"],
      };

      (fieldsByStep[currentStep] || []).forEach((field) => {
        delete updated[field];
      });

      return { ...updated, ...errors };
    });

    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0];
      toast.error(firstError);
      return false;
    }

    return true;
  };

  const goToNextStep = () => {
    if (!validateStep(step)) return;

    setStep((previous) => Math.min(previous + 1, STEPS.length));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goToPreviousStep = () => {
    setStep((previous) => Math.max(previous - 1, 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);

    // Permit selecting the same file again after removing it.
    event.target.value = "";

    if (selectedFiles.length === 0) return;

    const remainingSlots = MAX_IMAGES - images.length;

    if (remainingSlots <= 0) {
      toast.error(`You can upload a maximum of ${MAX_IMAGES} images.`);
      return;
    }

    const acceptedImages: ProductImage[] = [];

    for (const file of selectedFiles) {
      if (acceptedImages.length >= remainingSlots) {
        toast.warning(`You can upload a maximum of ${MAX_IMAGES} images.`);
        break;
      }

      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not a supported image file.`);
        continue;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        toast.error(`${file.name} exceeds the 5 MB image limit.`);
        continue;
      }

      acceptedImages.push({
        id: `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`,
        file,
        preview: URL.createObjectURL(file),
      });
    }

    if (acceptedImages.length > 0) {
      setImages((previous) => [...previous, ...acceptedImages]);
      clearFieldError("images");
    }
  };

  const removeImage = (imageId: string) => {
    setImages((previous) => {
      const imageToRemove = previous.find((image) => image.id === imageId);

      if (imageToRemove) {
        URL.revokeObjectURL(imageToRemove.preview);
      }

      return previous.filter((image) => image.id !== imageId);
    });
  };

  const handlePublishProduct = async () => {
    // This handler is only connected to the final review step's publish button.
    if (step !== STEPS.length) return;

    // Validate every step before submission.
    for (const currentStep of [1, 2, 3]) {
      if (!validateStep(currentStep)) {
        setStep(currentStep);
        return;
      }
    }

    if (!seller?._id) {
      toast.error("Your seller account is unavailable. Please sign in again.");
      return;
    }

    if (isSubmitting || isLoading) return;

    setIsSubmitting(true);
    setSubmitted(false);
    setCreatedSuccessfully(false);

    try {
      const optimizedImages: string[] = [];
      // Process one image at a time to keep browser memory use predictable.
      for (const image of images) {
        optimizedImages.push(await optimizeProductImage(image.file));
      }
      const encodedImageBytes = optimizedImages.reduce(
        (total, image) => total + image.length,
        0
      );

      // Keep the complete JSON request bounded, including base64 expansion.
      if (encodedImageBytes > 6_000_000) {
        throw new Error(
          "The optimized images are still too large. Remove an image or choose smaller files."
        );
      }

      const productData = {
        name: name.trim(),
        description: description.trim(),
        category,
        tags: tags.trim(),
        originalPrice: Number(originalPrice),
        discountPrice: Number(discountPrice),
        stock: Number(stock),
        shopId: seller._id,
        images: optimizedImages,
      };

      // The thunk clears the previous success state before its request starts.
      setSubmitted(true);
      dispatch(createProduct(productData));
    } catch (submitError) {
      console.error("Product creation failed:", submitError);
      toast.error(
        submitError instanceof Error
          ? submitError.message
          : "Unable to create the product. Please try again."
      );
      setSubmitted(false);
      setIsSubmitting(false);
    }
  };

  const discountPercentage =
    Number(originalPrice) > 0 && Number(discountPrice) >= 0
      ? Math.max(
          0,
          Math.round(
            ((Number(originalPrice) - Number(discountPrice)) /
              Number(originalPrice)) *
              100
          )
        )
      : 0;

  const renderError = (field: string) =>
    formErrors[field] ? (
      <p className="mt-2 text-xs font-medium text-red-600">
        {formErrors[field]}
      </p>
    ) : null;

  return (
    <div className="min-h-screen bg-[#f5f7fb] px-3 py-5 sm:px-5 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-slate-400">
              <span>Seller Dashboard</span>
              <span>/</span>
              <span className="text-[#0a2e5c]">Create Product</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#0a2e5c] sm:text-3xl">
              Create a New Product
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Add your product details, set your pricing, and publish your
              listing to your Pshop store.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-xl border border-blue-100 bg-white px-4 py-3 shadow-sm">
            <BsStars className="text-[#0a2e5c]" size={19} />
            <span className="text-sm font-semibold text-[#0a2e5c]">
              Product Wizard
            </span>
          </div>
        </div>

        {/* Progress */}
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
              const isComplete = item.number < step;
              const isActive = item.number === step;

              return (
                <button
                  type="button"
                  key={item.number}
                  onClick={() => {
                    if (item.number < step) {
                      setStep(item.number);
                    }
                  }}
                  disabled={item.number >= step}
                  className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition sm:p-4 ${
                    isActive
                      ? "border-blue-200 bg-blue-50"
                      : isComplete
                        ? "border-emerald-100 bg-emerald-50/50"
                        : "border-slate-100 bg-white"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      isActive
                        ? "bg-[#0a2e5c] text-white"
                        : isComplete
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {isComplete ? (
                      <AiOutlineCheck size={18} />
                    ) : (
                      item.icon
                    )}
                  </span>

                  <span className="min-w-0">
                    <span
                      className={`block truncate text-xs font-bold sm:text-sm ${
                        isActive || isComplete
                          ? "text-[#0a2e5c]"
                          : "text-slate-500"
                      }`}
                    >
                      {item.title}
                    </span>

                    <span className="mt-1 hidden text-[11px] text-slate-400 sm:block">
                      {isComplete
                        ? "Completed"
                        : isActive
                          ? "In progress"
                          : `Step ${item.number}`}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main form */}
        <div>
          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            {/* Step 1 */}
            {step === 1 && (
              <div className="p-5 sm:p-8 lg:p-10">
                <div className="mb-8 flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-[#0a2e5c]">
                    <AiOutlineAppstore size={24} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-slate-800">
                      Basic Information
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-slate-500">
                      Start with the essential details customers need to
                      understand your product.
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <label htmlFor="product-name" className={labelClass}>
                      Product Name <span className="text-red-500">*</span>
                    </label>

                    <input
                      id="product-name"
                      type="text"
                      value={name}
                      maxLength={120}
                      onChange={(event) => {
                        setName(event.target.value);
                        clearFieldError("name");
                      }}
                      className={inputClass}
                      placeholder="e.g. Premium Wireless Headphones"
                    />

                    <div className="mt-2 flex justify-between gap-3">
                      {renderError("name")}
                      <span className="ml-auto text-xs text-slate-400">
                        {name.length}/120
                      </span>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="product-category" className={labelClass}>
                      Product Category <span className="text-red-500">*</span>
                    </label>

                    <select
                      id="product-category"
                      value={category}
                      onChange={(event) => {
                        setCategory(event.target.value);
                        clearFieldError("category");
                      }}
                      className={inputClass}
                    >
                      <option value="">Choose a category</option>

                      {categoryList.map((item: any) => (
                        <option
                          value={item.title}
                          key={item._id ?? item.title}
                        >
                          {item.title}
                        </option>
                      ))}
                    </select>

                    {renderError("category")}
                  </div>

                  <div>
                    <label htmlFor="product-description" className={labelClass}>
                      Product Description{" "}
                      <span className="text-red-500">*</span>
                    </label>

                    <textarea
                      id="product-description"
                      rows={6}
                      maxLength={5000}
                      value={description}
                      onChange={(event) => {
                        setDescription(event.target.value);
                        clearFieldError("description");
                      }}
                      className={`${inputClass} resize-y`}
                      placeholder="Describe the product, its key features, materials, benefits, and anything else customers should know..."
                    />

                    <div className="mt-2 flex items-start justify-between gap-3">
                      {renderError("description")}
                      <span className="ml-auto shrink-0 text-xs text-slate-400">
                        {description.length}/5000
                      </span>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="product-tags" className={labelClass}>
                      Product Tags{" "}
                      <span className="font-normal text-slate-400">
                        (Optional)
                      </span>
                    </label>

                    <div className="relative">
                      <AiOutlineTag
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        size={18}
                      />

                      <input
                        id="product-tags"
                        type="text"
                        value={tags}
                        onChange={(event) => setTags(event.target.value)}
                        className={`${inputClass} pl-11`}
                        placeholder="e.g. electronics, wireless, accessories"
                      />
                    </div>

                    <p className="mt-2 text-xs leading-5 text-slate-400">
                      Separate multiple tags with commas.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2 */}
            {step === 2 && (
              <div className="p-5 sm:p-8 lg:p-10">
                <div className="mb-8 flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <AiOutlineDollar size={25} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-slate-800">
                      Pricing & Inventory
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-slate-500">
                      Set your product prices and specify how many units are
                      available.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                    <label htmlFor="original-price" className={labelClass}>
                      Original Price (USD){" "}
                      <span className="text-red-500">*</span>
                    </label>

                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                        $
                      </span>

                      <input
                        id="original-price"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={originalPrice}
                        onChange={(event) => {
                          setOriginalPrice(event.target.value);
                          clearFieldError("originalPrice");
                          clearFieldError("discountPrice");
                        }}
                        className={`${inputClass} pl-9`}
                        placeholder="0.00"
                      />
                    </div>

                    {renderError("originalPrice")}

                    <p className="mt-2 text-xs text-slate-400">
                      The regular price before any discount.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="discount-price" className={labelClass}>
                      Selling Price (USD){" "}
                      <span className="text-red-500">*</span>
                    </label>

                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                        $
                      </span>

                      <input
                        id="discount-price"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={discountPrice}
                        onChange={(event) => {
                          setDiscountPrice(event.target.value);
                          clearFieldError("discountPrice");
                        }}
                        className={`${inputClass} pl-9`}
                        placeholder="0.00"
                      />
                    </div>

                    {renderError("discountPrice")}

                    <p className="mt-2 text-xs text-slate-400">
                      The price customers will pay.
                    </p>
                  </div>

                  <div className="md:col-span-2">
                    <label htmlFor="product-stock" className={labelClass}>
                      Available Stock <span className="text-red-500">*</span>
                    </label>

                    <div className="relative">
                      <BsBoxSeam
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        size={18}
                      />

                      <input
                        id="product-stock"
                        type="number"
                        min="0"
                        step="1"
                        value={stock}
                        onChange={(event) => {
                          setStock(event.target.value);
                          clearFieldError("stock");
                        }}
                        className={`${inputClass} pl-11`}
                        placeholder="Enter the number of available units"
                      />
                    </div>

                    {renderError("stock")}

                    <p className="mt-2 text-xs text-slate-400">
                      Enter 0 if the product is currently out of stock.
                    </p>
                  </div>
                </div>

                {/* Price preview */}
                {Number(originalPrice) > 0 && Number(discountPrice) > 0 && (
                  <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50/60 p-5">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#0a2e5c]">
                      <BsStars size={17} />
                      Pricing Preview
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <span className="text-2xl font-bold text-[#0a2e5c]">
                        {formatCurrency(discountPrice)}
                      </span>

                      {Number(originalPrice) >= Number(discountPrice) && (
                        <span className="text-sm text-slate-400 line-through">
                          {formatCurrency(originalPrice)}
                        </span>
                      )}

                      {discountPercentage > 0 &&
                        Number(discountPrice) <= Number(originalPrice) && (
                          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                            {discountPercentage}% OFF
                          </span>
                        )}
                    </div>

                    {Number(discountPrice) > Number(originalPrice) && (
                      <p className="mt-3 text-xs font-medium text-red-600">
                        Selling price must not exceed the original price.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Step 3 */}
            {step === 3 && (
              <div className="p-5 sm:p-8 lg:p-10">
                <div className="mb-8 flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
                    <AiOutlineFileImage size={25} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-slate-800">
                      Product Images
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-slate-500">
                      High-quality images help customers understand what
                      you're selling.
                    </p>
                  </div>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="hidden"
                  aria-label="Upload product images"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={images.length >= MAX_IMAGES}
                  className="group flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-5 py-10 text-center transition hover:border-[#0a2e5c] hover:bg-blue-50/40 disabled:cursor-not-allowed disabled:opacity-60 sm:py-14"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-[#0a2e5c] transition group-hover:scale-105">
                    <AiOutlineCloudUpload size={32} />
                  </div>

                  <h3 className="mt-5 font-bold text-slate-800">
                    Click to upload product images
                  </h3>

                  <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                    Choose clear product photos from your device. You can
                    upload multiple images.
                  </p>

                  <span className="mt-4 rounded-xl bg-[#0a2e5c] px-5 py-2.5 text-sm font-semibold text-white">
                    Browse Images
                  </span>

                  <p className="mt-3 text-xs text-slate-400">
                    Images only · Maximum 5 images · 5 MB each before automatic optimization
                  </p>
                </button>

                {renderError("images")}

                <div className="mt-6 flex items-center justify-between gap-3">
                  <h3 className="font-bold text-slate-800">
                    Uploaded Images
                  </h3>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    {images.length}/{MAX_IMAGES}
                  </span>
                </div>

                {images.length > 0 ? (
                  <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                    {images.map((image, index) => (
                      <div
                        key={image.id}
                        className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white"
                      >
                        <img
                          src={image.preview}
                          alt={`Product image ${index + 1}`}
                          className="h-36 w-full object-cover sm:h-40"
                        />

                        {index === 0 && (
                          <span className="absolute left-2 top-2 rounded-lg bg-[#0a2e5c] px-2.5 py-1 text-[10px] font-bold text-white shadow">
                            COVER IMAGE
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => removeImage(image.id)}
                          aria-label={`Remove image ${index + 1}`}
                          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white/95 text-red-600 shadow-sm transition hover:bg-red-50"
                        >
                          <AiOutlineDelete size={17} />
                        </button>

                        <div className="truncate px-3 py-2 text-xs text-slate-500">
                          {image.file.name}
                        </div>
                      </div>
                    ))}

                    {images.length < MAX_IMAGES && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex min-h-[170px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 text-slate-500 transition hover:border-[#0a2e5c] hover:text-[#0a2e5c]"
                      >
                        <AiOutlinePlus size={25} />
                        <span className="mt-2 text-xs font-semibold">
                          Add another
                        </span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="mt-5 rounded-2xl border border-slate-100 bg-white px-5 py-8 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                      <AiOutlineInbox size={25} />
                    </div>

                    <p className="mt-3 text-sm font-semibold text-slate-700">
                      No images uploaded yet
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Upload at least one image to continue.
                    </p>
                  </div>
                )}

                <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4">
                  <AiOutlineInfoCircle
                    className="mt-0.5 shrink-0 text-amber-600"
                    size={19}
                  />

                  <p className="text-xs leading-5 text-amber-800">
                    Your first image will be treated as the cover image in this
                    form. Make sure it clearly shows the product. Your backend
                    must preserve the image order for this to remain the cover
                    image after upload.
                  </p>
                </div>
              </div>
            )}

            {/* Step 4 */}
            {step === 4 && (
              <div className="p-5 sm:p-8 lg:p-10">
                <div className="mb-8 flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <AiOutlineCheckCircle size={25} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-slate-800">
                      Review Your Product
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-slate-500">
                      Check the information below. Your product is published
                      only when you click Publish Product.
                    </p>
                  </div>
                </div>

                {/* Product preview card */}
                <div className="overflow-hidden rounded-2xl border border-slate-200">
                  <div className="flex flex-col gap-5 bg-slate-50 p-5 sm:flex-row sm:p-6">
                    <div className="grid w-full shrink-0 grid-cols-2 content-start gap-3 sm:w-80 sm:grid-cols-3">
                      {images.length > 0 ? images.map((image, index) => (
                        <div key={image.id} className="relative aspect-square w-full self-start overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                          <img
                            src={image.preview}
                            alt={`${name || "Product"} image ${index + 1}`}
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                          />
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 to-transparent px-2 pb-2 pt-6">
                            <span className="text-[10px] font-bold uppercase tracking-wide text-white">
                              {index === 0 ? "Cover image" : `Image ${index + 1}`}
                            </span>
                          </div>
                        </div>
                      )) : (
                        <div className="col-span-2 flex aspect-square items-center justify-center self-start rounded-xl border border-slate-200 bg-white text-slate-300 sm:col-span-3">
                          <AiOutlineShopping size={42} />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <span className="inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-[#0a2e5c]">
                        {category}
                      </span>

                      <h3 className="mt-3 break-words text-xl font-bold text-slate-800">
                        {name}
                      </h3>

                      <p className="mt-2 line-clamp-4 whitespace-pre-wrap break-words text-sm leading-6 text-slate-500">
                        {description}
                      </p>

                      {tags.trim() && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {tags
                            .split(",")
                            .map((tag) => tag.trim())
                            .filter(Boolean)
                            .map((tag, index) => (
                              <span
                                key={`${tag}-${index}`}
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-500"
                              >
                                #{tag}
                              </span>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-px border-t border-slate-200 bg-slate-200 sm:grid-cols-3">
                    <div className="bg-white p-5">
                      <p className="text-xs font-medium text-slate-400">
                        Selling Price
                      </p>
                      <p className="mt-2 text-xl font-bold text-[#0a2e5c]">
                        {formatCurrency(discountPrice)}
                      </p>
                    </div>

                    <div className="bg-white p-5">
                      <p className="text-xs font-medium text-slate-400">
                        Original Price
                      </p>
                      <p className="mt-2 text-xl font-bold text-slate-700">
                        {formatCurrency(originalPrice)}
                      </p>
                    </div>

                    <div className="bg-white p-5">
                      <p className="text-xs font-medium text-slate-400">
                        Available Stock
                      </p>
                      <p className="mt-2 text-xl font-bold text-slate-700">
                        {Number(stock).toLocaleString()}
                        <span className="ml-1 text-sm font-normal text-slate-400">
                          units
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Checklist */}
                <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5">
                  <h3 className="font-bold text-emerald-900">
                    Ready to publish?
                  </h3>

                  <div className="mt-4 space-y-3">
                    {[
                      `Product name: ${name}`,
                      `Category: ${category}`,
                      `Selling price: ${formatCurrency(discountPrice)}`,
                      `${images.length} product image${images.length === 1 ? "" : "s"} uploaded`,
                    ].map((item) => (
                      <div
                        key={item}
                        className="flex items-start gap-2 text-sm text-emerald-800"
                      >
                        <AiOutlineCheckCircle
                          size={18}
                          className="mt-0.5 shrink-0"
                        />
                        <span className="break-words">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="mt-5 text-xs leading-5 text-slate-400">
                  By publishing, you confirm that your product details and
                  pricing are accurate. Make sure your listing complies with
                  your store's policies.
                </p>
              </div>
            )}

            {/* Footer navigation */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
              <button
                type="button"
                onClick={() => {
                  if (step === 1) {
                    navigate("/dashboard");
                  } else {
                    goToPreviousStep();
                  }
                }}
                disabled={isSubmitting || isLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
              >
                <AiOutlineArrowLeft size={17} />
                {step === 1 ? "Cancel" : "Previous Step"}
              </button>

              <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                <AiOutlineCheckCircle size={16} className="text-emerald-500" />
                Your progress is maintained while this page stays open
              </div>

              {step < STEPS.length ? (
                <button
                  type="button"
                  onClick={goToNextStep}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a2e5c] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#123d73]"
                >
                  Continue
                  <AiOutlineArrowRight size={17} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePublishProduct}
                  disabled={isSubmitting || isLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a2e5c] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#123d73] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting || isLoading ? (
                    <>
                      <AiOutlineLoading3Quarters
                        className="animate-spin"
                        size={18}
                      />
                      Publishing...
                    </>
                  ) : (
                    <>
                      <AiOutlineCheckCircle size={18} />
                      Publish Product
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Bottom note */}
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
            <AiOutlineInfoCircle
              size={19}
              className="mt-0.5 shrink-0 text-[#0a2e5c]"
            />

            <p className="text-xs leading-5 text-slate-600">
              <span className="font-bold text-[#0a2e5c]">
                Helpful tip:
              </span>{" "}
              Use a clear product name, a detailed description, accurate
              pricing, and high-quality images to create a stronger product
              listing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShopCreateProduct;
