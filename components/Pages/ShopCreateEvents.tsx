"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "@/lib/router-compat";
import { useCategoryOptions } from "@/lib/useCategoryOptions";
import { toast } from "react-toastify";
import { createevent } from "@/redux/actions/event";
import { server } from "@/lib/server";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCalendar,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiDollarSign,
  FiImage,
  FiInfo,
  FiPackage,
  FiPlus,
  FiTag,
  FiTrash2,
  FiUploadCloud,
  FiX,
} from "react-icons/fi";

type EventImage = {
  id: string;
  name: string;
  preview: string;
  existing?: { public_id: string; url: string };
};

const BRAND = "#0a2e5c";

const steps = [
  { title: "Event details", description: "Tell us about your event", icon: FiInfo },
  { title: "Pricing & stock", description: "Set your event pricing", icon: FiDollarSign },
  { title: "Schedule", description: "Choose event dates", icon: FiCalendar },
  { title: "Images & review", description: "Make your event stand out", icon: FiImage },
];

const inputClass =
  "mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#0a2e5c] focus:ring-4 focus:ring-blue-50";

const labelClass = "block text-sm font-semibold text-slate-700";

const ShopCreateEvents = ({ editEventId }: { editEventId?: string } = {}) => {
  const { seller } = useSelector((state: any) => state.seller);
  const { success, error } = useSelector((state: any) => state.events);

  const dispatch: any = useDispatch();
  const navigate = useNavigate();
  const categoryOptions = useCategoryOptions();

  const [step, setStep] = useState(0);
  const [images, setImages] = useState<EventImage[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [stock, setStock] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isLoadingEvent, setIsLoadingEvent] = useState(Boolean(editEventId));
  const [eventNotFound, setEventNotFound] = useState(false);
  const previewUrlsRef = useRef<Set<string>>(new Set());

  const today = useMemo(() => {
    const date = new Date();
    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60_000
    );
    return localDate.toISOString().slice(0, 10);
  }, []);

  const minEndDate = useMemo(() => {
    if (!startDate) return "";

    const date = new Date(`${startDate}T12:00:00`);
    date.setDate(date.getDate() + 3);

    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60_000
    );

    return localDate.toISOString().slice(0, 10);
  }, [startDate]);

  const discountPercentage = useMemo(() => {
    const original = Number(originalPrice);
    const discounted = Number(discountPrice);

    if (
      original > 0 &&
      discounted >= 0 &&
      discounted < original
    ) {
      return Math.round(((original - discounted) / original) * 100);
    }

    return 0;
  }, [originalPrice, discountPrice]);

  const formatPrice = (value: string | number) => {
    const amount = Number(value);

    if (!Number.isFinite(amount)) return "₦0";

    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 2,
    }).format(amount);
  };

  useEffect(() => {
    if (!editEventId && error) {
      toast.error(typeof error === "string" ? error : "Unable to create event.");
      setIsSubmitting(false);
      setSubmitted(false);
    }
  }, [editEventId, error]);

  useEffect(() => {
    if (!editEventId && submitted && success) {
      toast.success("Your event has been created successfully!");
      setSubmitted(false);
      setIsSubmitting(false);
      navigate("/dashboard-events");
    }
  }, [editEventId, success, submitted, navigate]);

  useEffect(() => {
    if (!editEventId || !seller?._id) return;

    let active = true;
    setIsLoadingEvent(true);
    setEventNotFound(false);

    axios
      .get(`${server}/event/get-all-events/${seller._id}`)
      .then(({ data }) => {
        if (!active) return;
        const event = (Array.isArray(data.events) ? data.events : []).find(
          (item: any) => item._id === editEventId
        );

        if (!event) {
          setEventNotFound(true);
          return;
        }

        const toInputDate = (value: string | Date) => {
          const date = new Date(value);
          const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
          return local.toISOString().slice(0, 10);
        };

        setName(event.name || "");
        setDescription(event.description || "");
        setCategory(event.category || "");
        setTags(event.tags || "");
        setOriginalPrice(String(event.originalPrice ?? ""));
        setDiscountPrice(String(event.discountPrice ?? ""));
        setStock(String(event.stock ?? ""));
        setStartDate(event.start_Date ? toInputDate(event.start_Date) : "");
        setEndDate(event.Finish_Date ? toInputDate(event.Finish_Date) : "");
        setImages(
          (Array.isArray(event.images) ? event.images : []).map(
            (image: any, index: number) => ({
              id: image.public_id || `${image.url}-${index}`,
              name: `Event image ${index + 1}`,
              preview: image.url,
              existing: image,
            })
          )
        );
      })
      .catch((requestError) => {
        if (!active) return;
        setEventNotFound(true);
        toast.error(
          requestError?.response?.data?.message || "Unable to load this event."
        );
      })
      .finally(() => {
        if (active) setIsLoadingEvent(false);
      });

    return () => {
      active = false;
    };
  }, [editEventId, seller?._id]);

  useEffect(
    () => () => {
      previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrlsRef.current.clear();
    },
    []
  );

  const validateStep = (currentStep: number) => {
    if (currentStep === 0) {
      if (!name.trim()) {
        toast.error("Please enter an event name.");
        return false;
      }

      if (!description.trim()) {
        toast.error("Please enter an event description.");
        return false;
      }

      if (!category) {
        toast.error("Please select an event category.");
        return false;
      }
    }

    if (currentStep === 1) {
      const original = Number(originalPrice);
      const discounted = Number(discountPrice);
      const quantity = Number(stock);

      if (!originalPrice || !Number.isFinite(original) || original <= 0) {
        toast.error("Enter a valid original price.");
        return false;
      }

      if (
        discountPrice === "" ||
        !Number.isFinite(discounted) ||
        discounted <= 0
      ) {
        toast.error("Enter a valid discounted price.");
        return false;
      }

      if (discounted > original) {
        toast.error("The discounted price cannot exceed the original price.");
        return false;
      }

      if (stock === "" || !Number.isInteger(quantity) || quantity < 0) {
        toast.error("Enter a valid stock quantity.");
        return false;
      }
    }

    if (currentStep === 2) {
      if (!startDate || !endDate) {
        toast.error("Please select both event dates.");
        return false;
      }

      if (!editEventId && startDate < today) {
        toast.error("The event start date cannot be in the past.");
        return false;
      }

      if (endDate < minEndDate) {
        toast.error("The event must end at least three days after it starts.");
        return false;
      }
    }

    if (currentStep === 3 && images.length === 0) {
      toast.error("Please upload at least one event image.");
      return false;
    }

    return true;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;

    setStep((previous) => Math.min(previous + 1, steps.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePrevious = () => {
    setStep((previous) => Math.max(previous - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleStartDateChange = (value: string) => {
    setStartDate(value);

    const date = new Date(`${value}T12:00:00`);
    date.setDate(date.getDate() + 3);

    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60_000
    )
      .toISOString()
      .slice(0, 10);

    if (!endDate || endDate < localDate) {
      setEndDate("");
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const remainingSlots = 5 - images.length;

    if (remainingSlots <= 0) {
      toast.info("You can upload a maximum of 5 images.");
      e.target.value = "";
      return;
    }

    const acceptedFiles = files.slice(0, remainingSlots);
    const newImages: EventImage[] = [];

    if (files.length > remainingSlots) {
      toast.info(`You can add only ${remainingSlots} more image(s).`);
    }

    acceptedFiles.forEach((file) => {
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not a valid image.`);
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} exceeds the 5MB limit.`);
        return;
      }

      newImages.push({
        id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
        name: file.name,
        preview: URL.createObjectURL(file),
      });
      previewUrlsRef.current.add(newImages[newImages.length - 1].preview);
    });

    setImages((previous) => [...previous, ...newImages]);
    e.target.value = "";
  };

  const removeImage = (id: string) => {
    setImages((previous) => {
      const imageToRemove = previous.find((image) => image.id === id);

      if (imageToRemove?.preview.startsWith("blob:")) {
        URL.revokeObjectURL(imageToRemove.preview);
        previewUrlsRef.current.delete(imageToRemove.preview);
      }

      return previous.filter((image) => image.id !== id);
    });
  };

  const handleSubmit = async () => {
    // This action is only valid from the final review step. Keep every
    // Continue action strictly as step navigation.
    if (step !== steps.length - 1) return;

    for (let currentStep = 0; currentStep < steps.length; currentStep += 1) {
      if (!validateStep(currentStep)) {
        setStep(currentStep);
        return;
      }
    }

    if (!seller?._id) {
      toast.error("Your shop information could not be found. Please sign in again.");
      return;
    }

    if (isSubmitting) return;

    setIsSubmitting(true);
    setSubmitted(true);

    try {
      const imageData = await Promise.all(
        images.map(async (image) => {
          if (image.existing) return image.existing;

          const response = await fetch(image.preview);
          const blob = await response.blob();

          return new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () =>
              typeof reader.result === "string"
                ? resolve(reader.result)
                : reject(new Error(`Unable to read ${image.name}`));
            reader.onerror = () =>
              reject(new Error(`Unable to read ${image.name}`));
            reader.readAsDataURL(blob);
          });
        })
      );

      const data = {
        name: name.trim(),
        description: description.trim(),
        category,
        tags: tags.trim(),
        originalPrice: Number(originalPrice),
        discountPrice: Number(discountPrice),
        stock: Number(stock),
        images: imageData,
        shopId: seller._id,
        start_Date: new Date(`${startDate}T12:00:00`).toISOString(),
        Finish_Date: new Date(`${endDate}T12:00:00`).toISOString(),
      };

      if (editEventId) {
        const response = await axios.put(
          `${server}/event/update-shop-event/${editEventId}`,
          data,
          { withCredentials: true }
        );
        toast.success(response.data?.message || "Event updated successfully!");
        navigate("/dashboard-events");
        return;
      }

      dispatch(createevent(data));
    } catch (requestError: any) {
      toast.error(
        requestError?.response?.data?.message ||
          (editEventId
            ? "Unable to save event changes. Please try again."
            : "There was a problem preparing your images. Please try again.")
      );
      setIsSubmitting(false);
      setSubmitted(false);
    }
  };

  const renderFieldHint = (text: string) => (
    <p className="mt-2 text-xs leading-5 text-slate-500">{text}</p>
  );

  if (editEventId && isLoadingEvent) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 bg-slate-50/80">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-[#0a2e5c]" />
        <p className="text-sm text-slate-500">Loading event details...</p>
      </div>
    );
  }

  if (editEventId && eventNotFound) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-5 text-center">
        <FiCalendar size={34} className="text-slate-300" />
        <h1 className="mt-4 text-xl font-bold text-slate-900">Event unavailable</h1>
        <p className="mt-2 text-sm text-slate-500">
          This event may have been removed or may not belong to your shop.
        </p>
        <button
          type="button"
          onClick={() => navigate("/dashboard-events")}
          className="mt-5 rounded-xl bg-[#0a2e5c] px-5 py-3 text-sm font-bold text-white hover:bg-[#123d75]"
        >
          Back to events
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/80 px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Page heading */}
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              Seller workspace
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {editEventId ? "Edit event" : "Create an event"}
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
              {editEventId
                ? "Update your event through the same guided steps used to create it."
                : "Set up your event, choose your pricing, and get it ready for customers."}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/dashboard-events")}
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
          >
            <FiArrowLeft />
            Back to events
          </button>
        </div>

        {/* Progress card */}
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Step {step + 1} of {steps.length}
              </p>
              <h2 className="mt-1 text-lg font-bold text-slate-900">
                {steps[step].title}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-50 px-3 py-2 text-sm font-bold text-[#0a2e5c]">
              {Math.round(((step + 1) / steps.length) * 100)}% complete
            </div>
          </div>

          <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#0a2e5c] transition-all duration-500"
              style={{ width: `${((step + 1) / steps.length) * 100}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {steps.map((item, index) => {
              const StepIcon = item.icon;
              const isComplete = index < step;
              const isCurrent = index === step;

              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => {
                    if (index < step) setStep(index);
                    if (index > step && validateStep(step)) setStep(index);
                  }}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                    isCurrent
                      ? "border-blue-200 bg-blue-50/80"
                      : isComplete
                      ? "border-emerald-100 bg-emerald-50/50"
                      : "border-slate-100 bg-white hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      isCurrent
                        ? "bg-[#0a2e5c] text-white"
                        : isComplete
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {isComplete ? <FiCheck /> : <StepIcon size={17} />}
                  </span>

                  <span className="min-w-0">
                    <span
                      className={`block truncate text-xs font-bold sm:text-sm ${
                        isCurrent ? "text-[#0a2e5c]" : "text-slate-700"
                      }`}
                    >
                      {item.title}
                    </span>
                    <span className="mt-1 hidden text-[11px] text-slate-500 sm:block">
                      {item.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={(event) => event.preventDefault()}>
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_290px]">
            {/* Main form */}
            <div className="min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
                <h2 className="text-lg font-bold text-slate-900">
                  {steps[step].title}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {steps[step].description}
                </p>
              </div>

              <div className="p-5 sm:p-7">
                {/* STEP 1: Details */}
                {step === 0 && (
                  <div className="space-y-6">
                    <div>
                      <label htmlFor="event-name" className={labelClass}>
                        Event name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="event-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={inputClass}
                        placeholder="e.g. Summer Fashion Showcase"
                        maxLength={120}
                        required
                      />
                      {renderFieldHint(
                        "Choose a clear, memorable name that tells customers what your event is about."
                      )}
                    </div>

                    <div>
                      <label htmlFor="event-description" className={labelClass}>
                        Event description <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        id="event-description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className={`${inputClass} min-h-40 resize-y leading-6`}
                        placeholder="Describe your event, what attendees can expect, and what makes it special..."
                        rows={6}
                        maxLength={3000}
                        required
                      />
                      <div className="mt-2 flex justify-between gap-3 text-xs text-slate-400">
                        <span>Make your description informative and engaging.</span>
                        <span>{description.length}/3000</span>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="event-category" className={labelClass}>
                        Category <span className="text-rose-500">*</span>
                      </label>
                      <select
                        id="event-category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className={inputClass}
                        required
                      >
                        <option value="">Choose a category</option>
                        {categoryOptions.map((item: any) => (
                          <option
                            key={item._id ?? item.title}
                            value={item.title}
                          >
                            {item.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="event-tags" className={labelClass}>
                        Search tags
                      </label>
                      <div className="relative">
                        <FiTag className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          id="event-tags"
                          type="text"
                          value={tags}
                          onChange={(e) => setTags(e.target.value)}
                          className={`${inputClass} pl-11`}
                          placeholder="fashion, music, networking"
                        />
                      </div>
                      {renderFieldHint(
                        "Separate tags with commas to help customers discover your event."
                      )}
                    </div>
                  </div>
                )}

                {/* STEP 2: Pricing */}
                {step === 1 && (
                  <div className="space-y-6">
                    <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
                      <div className="flex items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0a2e5c] shadow-sm">
                          <FiDollarSign size={20} />
                        </span>
                        <div>
                          <h3 className="text-sm font-bold text-[#0a2e5c]">
                            Set a competitive price
                          </h3>
                          <p className="mt-1 text-xs leading-5 text-slate-600">
                            Your discounted price is the price customers will pay. Make sure your pricing is correct before publishing.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="original-price" className={labelClass}>
                          Original price (₦) <span className="text-rose-500">*</span>
                        </label>
                        <input
                          id="original-price"
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={originalPrice}
                          onChange={(e) => setOriginalPrice(e.target.value)}
                          className={inputClass}
                          placeholder="45000"
                          required
                        />
                      </div>

                      <div>
                        <label htmlFor="discount-price" className={labelClass}>
                          Discounted price (₦) <span className="text-rose-500">*</span>
                        </label>
                        <input
                          id="discount-price"
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={discountPrice}
                          onChange={(e) => setDiscountPrice(e.target.value)}
                          className={inputClass}
                          placeholder="32000"
                          required
                        />
                      </div>
                    </div>

                    {discountPercentage > 0 && (
                      <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                        <div>
                          <p className="text-sm font-bold text-emerald-800">
                            Customer discount
                          </p>
                          <p className="mt-1 text-xs text-emerald-700">
                            Customers save{" "}
                            {formatPrice(
                              Number(originalPrice) - Number(discountPrice)
                            )}
                          </p>
                        </div>
                        <span className="rounded-lg bg-emerald-100 px-3 py-2 text-lg font-extrabold text-emerald-800">
                          {discountPercentage}% OFF
                        </span>
                      </div>
                    )}

                    <div>
                      <label htmlFor="event-stock" className={labelClass}>
                        Available stock <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <FiPackage className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          id="event-stock"
                          type="number"
                          min="0"
                          step="1"
                          value={stock}
                          onChange={(e) => setStock(e.target.value)}
                          className={`${inputClass} pl-11`}
                          placeholder="50"
                          required
                        />
                      </div>
                      {renderFieldHint(
                        "Enter the number of tickets, passes, or event items available for sale."
                      )}
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Pricing preview
                      </p>
                      <div className="mt-3 flex flex-wrap items-baseline gap-3">
                        <span className="text-2xl font-extrabold text-[#0a2e5c]">
                          {discountPrice ? formatPrice(discountPrice) : "₦0"}
                        </span>
                        {Number(originalPrice) > Number(discountPrice) &&
                          Number(discountPrice) > 0 && (
                            <span className="text-sm text-slate-400 line-through">
                              {formatPrice(originalPrice)}
                            </span>
                          )}
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 3: Schedule */}
                {step === 2 && (
                  <div className="space-y-6">
                    <div className="rounded-2xl border border-violet-100 bg-violet-50/60 p-4">
                      <div className="flex items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-violet-700 shadow-sm">
                          <FiCalendar size={20} />
                        </span>
                        <div>
                          <h3 className="text-sm font-bold text-violet-900">
                            Plan your event dates
                          </h3>
                          <p className="mt-1 text-xs leading-5 text-slate-600">
                            The end date must be at least three days after the start date.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="start-date" className={labelClass}>
                        Event start date <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <FiCalendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          id="start-date"
                          type="date"
                          min={editEventId ? undefined : today}
                          value={startDate}
                          onChange={(e) => handleStartDateChange(e.target.value)}
                          className={`${inputClass} pl-11`}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="end-date" className={labelClass}>
                        Event end date <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <FiClock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          id="end-date"
                          type="date"
                          min={minEndDate || (editEventId ? undefined : today)}
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          className={`${inputClass} pl-11`}
                          required
                        />
                      </div>
                      {renderFieldHint(
                        "Choose an end date at least three days after the start date."
                      )}
                    </div>

                    {startDate && endDate && endDate >= minEndDate && (
                      <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                        <FiCheckCircle className="shrink-0 text-emerald-600" size={21} />
                        <div>
                          <p className="text-sm font-bold text-emerald-800">
                            Event schedule selected
                          </p>
                          <p className="mt-1 text-xs text-emerald-700">
                            {startDate} — {endDate}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* STEP 4: Images and review */}
                {step === 3 && (
                  <div className="space-y-6">
                    <div>
                      <label className={labelClass}>
                        Event images <span className="text-rose-500">*</span>
                      </label>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Upload high-quality images that help customers understand your event.
                        Maximum 5 images, 5MB each.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {images.map((image, index) => (
                        <div
                          key={image.id}
                          className="group relative aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-slate-50"
                        >
                          <img
                            src={image.preview}
                            alt={image.name}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />

                          {index === 0 && (
                            <span className="absolute left-2 top-2 rounded-md bg-[#0a2e5c] px-2 py-1 text-[10px] font-bold text-white">
                              COVER
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => removeImage(image.id)}
                            aria-label={`Remove ${image.name}`}
                            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-rose-600 shadow-sm transition hover:bg-rose-50"
                          >
                            <FiTrash2 size={15} />
                          </button>

                          <div className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/70 to-transparent px-3 pb-3 pt-8 text-xs text-white">
                            {image.name}
                          </div>
                        </div>
                      ))}

                      {images.length < 5 && (
                        <label
                          htmlFor="event-images"
                          className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-4 text-center transition hover:border-blue-400 hover:bg-blue-50/60"
                        >
                          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#0a2e5c] shadow-sm">
                            <FiUploadCloud size={23} />
                          </span>
                          <span className="mt-3 text-sm font-bold text-slate-700">
                            Add images
                          </span>
                          <span className="mt-1 text-xs text-slate-400">
                            {images.length}/5 uploaded
                          </span>
                          <input
                            id="event-images"
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleImageChange}
                            className="sr-only"
                          />
                        </label>
                      )}
                    </div>

                    <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                      <div className="flex items-start gap-3">
                        <FiImage className="mt-0.5 shrink-0 text-[#0a2e5c]" size={19} />
                        <div>
                          <p className="text-sm font-bold text-[#0a2e5c]">
                            Make a strong first impression
                          </p>
                          <p className="mt-1 text-xs leading-5 text-slate-600">
                            Your first image will be used as the cover image in this form.
                            Use clear, well-lit images that represent your event.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Review summary */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200">
                      <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
                        <h3 className="text-sm font-bold text-slate-800">
                          Review your event
                        </h3>
                      </div>

                      <div className="space-y-4 p-4">
                        <div>
                          <p className="text-xs text-slate-400">Event name</p>
                          <p className="mt-1 break-words text-sm font-bold text-slate-800">
                            {name || "Not provided"}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-slate-400">Category</p>
                            <p className="mt-1 break-words text-sm font-semibold text-slate-700">
                              {category || "Not selected"}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-400">Available stock</p>
                            <p className="mt-1 text-sm font-semibold text-slate-700">
                              {stock || "0"} units
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-slate-400">Selling price</p>
                            <p className="mt-1 text-sm font-extrabold text-[#0a2e5c]">
                              {formatPrice(discountPrice || 0)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-400">Event images</p>
                            <p className="mt-1 text-sm font-semibold text-slate-700">
                              {images.length} image(s)
                            </p>
                          </div>
                        </div>

                        <div>
                          <p className="text-xs text-slate-400">Event dates</p>
                          <p className="mt-1 text-sm font-semibold text-slate-700">
                            {startDate || "Not selected"} — {endDate || "Not selected"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Form navigation */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <button
                  type="button"
                  onClick={handlePrevious}
                  disabled={step === 0 || isSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <FiArrowLeft />
                  Previous
                </button>

                {step < steps.length - 1 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a2e5c] px-6 py-3 text-sm font-bold text-white shadow-md shadow-blue-950/10 transition hover:bg-[#123d75]"
                  >
                    Continue
                    <FiArrowRight />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a2e5c] px-6 py-3 text-sm font-bold text-white shadow-md shadow-blue-950/10 transition hover:bg-[#123d75] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                        {editEventId ? "Saving changes..." : "Creating event..."}
                      </>
                    ) : (
                      <>
                        <FiCheckCircle size={17} />
                        {editEventId ? "Save changes" : "Create event"}
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Right sidebar */}
            <aside className="space-y-5">
              <div className="overflow-hidden rounded-2xl bg-[#0a2e5c] p-5 text-white shadow-sm">
                <div className="mb-5 flex items-center justify-between">
                  <span className="rounded-xl bg-white/10 p-3">
                    <FiCalendar size={22} />
                  </span>
                  <span className="rounded-full border border-white/20 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-100">
                    Live summary
                  </span>
                </div>

                <h3 className="break-words text-xl font-extrabold">
                  {name || "Your event name"}
                </h3>

                <p className="mt-2 line-clamp-3 text-sm leading-6 text-blue-100/80">
                  {description || "Your event description will appear here as you fill in the form."}
                </p>

                <div className="mt-5 border-t border-white/15 pt-5">
                  <p className="text-xs font-medium text-blue-100/70">
                    Event price
                  </p>
                  <div className="mt-1 flex flex-wrap items-baseline gap-2">
                    <span className="text-2xl font-extrabold">
                      {formatPrice(discountPrice || 0)}
                    </span>
                    {Number(originalPrice) > Number(discountPrice) &&
                      Number(discountPrice) > 0 && (
                        <span className="text-sm text-blue-200/60 line-through">
                          {formatPrice(originalPrice)}
                        </span>
                      )}
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white/10 p-3">
                    <p className="text-[11px] text-blue-100/70">Stock</p>
                    <p className="mt-1 text-lg font-bold">{stock || "0"}</p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3">
                    <p className="text-[11px] text-blue-100/70">Images</p>
                    <p className="mt-1 text-lg font-bold">{images.length}/5</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <FiCheckCircle size={20} />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">
                      Event checklist
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Complete every section
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  {[
                    { label: "Event details", complete: Boolean(name.trim() && description.trim() && category) },
                    { label: "Pricing & stock", complete: Boolean(originalPrice && discountPrice && stock !== "") },
                    { label: "Event schedule", complete: Boolean(startDate && endDate && endDate >= minEndDate) },
                    { label: "Event images", complete: images.length > 0 },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-3">
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full ${
                          item.complete
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {item.complete ? <FiCheck size={12} /> : <FiX size={12} />}
                      </span>
                      <span
                        className={`text-sm ${
                          item.complete
                            ? "font-medium text-slate-700"
                            : "text-slate-400"
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-4">
                <div className="flex items-start gap-3">
                  <FiInfo className="mt-0.5 shrink-0 text-amber-700" size={18} />
                  <div>
                    <h3 className="text-sm font-bold text-amber-900">
                      Before you publish
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-amber-800/80">
                      Double-check your pricing, stock, event dates, and images before creating the event.
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ShopCreateEvents;
