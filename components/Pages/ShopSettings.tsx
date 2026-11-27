
"use client";

import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { server } from "@/lib/server";
import {
  AiOutlineCamera,
  AiOutlineShop,
  AiOutlineEnvironment,
  AiOutlinePhone,
  AiOutlineInbox,
  AiOutlineFileText,
  AiOutlineCheckCircle,
  AiOutlineArrowRight,
  AiOutlineCloudUpload,
} from "react-icons/ai";
import { RxAvatar } from "react-icons/rx";
import axios from "axios";
import { loadSeller } from "@/redux/actions/user";
import { toast } from "react-toastify";

const ShopSettings = () => {
  const { seller } = useSelector((state: any) => state.seller);
  const dispatch: any = useDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [avatar, setAvatar] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [zipCode, setZipcode] = useState("");

  const [avatarLoading, setAvatarLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (seller) {
      setName(seller.name || "");
      setDescription(seller.description || "");
      setAddress(seller.address || "");
      setPhoneNumber(seller.phoneNumber || "");
      setZipcode(seller.zipCode || "");
    }
  }, [seller]);

  // Update shop avatar.
  const handleImage = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Please select a JPG, PNG, or WebP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Shop image must be smaller than 5 MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = async () => {
      if (typeof reader.result !== "string") return;

      setAvatar(reader.result);
      setAvatarLoading(true);

      try {
        await axios.put(
          `${server}/shop/update-shop-avatar`,
          { avatar: reader.result },
          { withCredentials: true }
        );

        await dispatch(loadSeller());
        toast.success("Shop logo updated successfully!");
      } catch (error: any) {
        setAvatar(null);
        toast.error(
          error?.response?.data?.message ||
            "Unable to update shop logo."
        );
      } finally {
        setAvatarLoading(false);
        e.target.value = "";
      }
    };

    reader.onerror = () => {
      toast.error("Unable to read the selected image.");
      e.target.value = "";
    };

    reader.readAsDataURL(file);
  };

  // Update shop information.
  const updateHandler = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (updating) return;

    setUpdating(true);

    try {
      await axios.put(
        `${server}/shop/update-seller-info`,
        {
          name,
          address,
          zipCode,
          phoneNumber,
          description,
        },
        { withCredentials: true }
      );

      await dispatch(loadSeller());
      toast.success("Shop information updated successfully!");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Unable to update shop information."
      );
    } finally {
      setUpdating(false);
    }
  };

  const inputClass =
    "h-12 w-full rounded-xl border border-[#E0E7F1] bg-[#F8FAFD] px-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#FF5A1F] focus:bg-white focus:ring-4 focus:ring-orange-500/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

  const iconClass =
    "absolute left-4 top-1/2 -translate-y-1/2 text-slate-400";

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1700px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#FF5A1F]">
            <AiOutlineShop size={17} />
            Seller dashboard
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-[#0B2D5C] sm:text-3xl">
            Shop Settings
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your shop profile, business information, and contact details.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">
          <AiOutlineCheckCircle size={17} />
          Shop profile
        </div>
      </div>

      {/* MAIN SETTINGS CARD */}
      <section className="w-full overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        {/* SHOP PROFILE / LOGO */}
        <div className="flex flex-col gap-5 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex min-w-0 items-center gap-4">
            <div className="relative h-20 w-20 shrink-0 rounded-2xl border border-slate-100 bg-[#F3F6FC] p-1">
              <div className="h-full w-full overflow-hidden rounded-xl">
                {avatar || seller?.avatar?.url ? (
                  <img
                    src={avatar || seller?.avatar?.url}
                    alt="Shop logo"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-400">
                    <RxAvatar size={48} />
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={avatarLoading}
                aria-label="Upload shop logo"
                className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#FF5A1F] text-white shadow-md transition hover:bg-[#e64712] disabled:opacity-60"
              >
                {avatarLoading ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <AiOutlineCamera size={17} />
                )}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                id="shopAvatar"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImage}
                className="hidden"
              />
            </div>

            <div className="min-w-0">
              <h2 className="truncate text-lg font-extrabold text-[#0B2D5C]">
                {seller?.name || "Your Shop"}
              </h2>

              <p className="mt-1 truncate text-sm text-slate-500">
                {seller?.email || "Shop account"}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                Seller account
              </p>
            </div>
          </div>

          <div className="sm:max-w-xs">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#FF5A1F]">
                <AiOutlineCloudUpload size={21} />
              </div>

              <div>
                <p className="text-sm font-bold text-[#0B2D5C]">
                  Shop logo
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  JPG, PNG or WebP. Maximum file size: 5 MB.
                </p>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={avatarLoading}
                  className="mt-2 text-sm font-bold text-[#FF5A1F] transition hover:text-[#e64712] disabled:opacity-60"
                >
                  {avatarLoading ? "Uploading..." : "Change shop logo"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* FORM HEADING */}
        <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#FF5A1F]">
              <AiOutlineShop size={23} />
            </div>

            <div>
              <h2 className="text-lg font-extrabold text-[#0B2D5C]">
                Business Information
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Keep your shop details accurate and up to date.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={updateHandler} className="p-5 sm:p-7">
          {/* SHOP DETAILS */}
          <div className="mb-7">
            <div className="mb-4">
              <h3 className="text-sm font-bold text-[#0B2D5C]">
                Shop details
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Tell customers about your business.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label htmlFor="shopName" className={labelClass}>
                  Shop name
                </label>

                <div className="relative">
                  <AiOutlineShop size={20} className={iconClass} />

                  <input
                    id="shopName"
                    type="text"
                    placeholder="Enter your shop name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`${inputClass} pl-12`}
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="description" className={labelClass}>
                  Shop description
                </label>

                <div className="relative">
                  <AiOutlineFileText
                    size={20}
                    className="absolute left-4 top-4 text-slate-400"
                  />

                  <textarea
                    id="description"
                    placeholder="Tell customers what your shop offers..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    maxLength={1000}
                    className="w-full resize-y rounded-xl border border-[#E0E7F1] bg-[#F8FAFD] py-3 pl-12 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#FF5A1F] focus:bg-white focus:ring-4 focus:ring-orange-500/10"
                  />
                </div>

                <p className="mt-1 text-right text-xs text-slate-400">
                  {description.length}/1000
                </p>
              </div>
            </div>
          </div>

          {/* CONTACT INFORMATION */}
          <div className="mb-6 border-t border-slate-100 pt-6">
            <div className="mb-4">
              <h3 className="text-sm font-bold text-[#0B2D5C]">
                Contact Information
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Provide the contact details customers can use to reach you.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="address" className={labelClass}>
                  Shop address
                </label>

                <div className="relative">
                  <AiOutlineEnvironment
                    size={20}
                    className={iconClass}
                  />

                  <input
                    id="address"
                    type="text"
                    autoComplete="street-address"
                    placeholder="Enter your shop address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className={`${inputClass} pl-12`}
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="phoneNumber" className={labelClass}>
                  Phone number
                </label>

                <div className="relative">
                  <AiOutlinePhone size={20} className={iconClass} />

                  <input
                    id="phoneNumber"
                    type="tel"
                    autoComplete="tel"
                    placeholder="Enter phone number"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className={`${inputClass} pl-12`}
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="zipCode" className={labelClass}>
                  ZIP / Postal code
                </label>

                <div className="relative">
                  <AiOutlineInbox size={20} className={iconClass} />

                  <input
                    id="zipCode"
                    type="text"
                    autoComplete="postal-code"
                    placeholder="Enter postal code"
                    value={zipCode}
                    onChange={(e) => setZipcode(e.target.value)}
                    className={`${inputClass} pl-12`}
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* SUBMIT */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-sm text-xs leading-5 text-slate-400">
              Make sure your business information is correct before saving.
            </p>

            <button
              type="submit"
              disabled={updating}
              className="group flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF451F] px-6 text-sm font-bold text-white shadow-[0_8px_20px_rgba(255,90,31,0.20)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_25px_rgba(255,90,31,0.30)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:w-auto sm:min-w-[190px]"
            >
              {updating ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Saving changes...
                </>
              ) : (
                <>
                  Update Shop
                  <AiOutlineArrowRight
                    size={20}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* FOOTER NOTE */}
      <div className="flex items-start justify-center gap-2 px-3 text-center">
        <AiOutlineCheckCircle
          size={16}
          className="mt-0.5 shrink-0 text-emerald-500"
        />
        <p className="text-xs leading-5 text-slate-400">
          Your shop information helps customers identify and connect with your business.
        </p>
      </div>
    </div>
  );
};

export default ShopSettings;