
"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useSelector } from "react-redux";
import { useNavigate, Link } from "@/lib/router-compat";
import {
  AiOutlineShop,
  AiOutlineUser,
  AiOutlineMail,
  AiOutlinePhone,
  AiOutlineEnvironment,
  AiOutlineLock,
  AiOutlineEye,
  AiOutlineEyeInvisible,
  AiOutlineArrowRight,
  AiOutlineCheckCircle,
  AiOutlineCloudUpload,
  AiOutlineInbox,
} from "react-icons/ai";
import { RxAvatar } from "react-icons/rx";
import axios from "axios";
import { toast } from "react-toastify";
import { server } from "@/lib/server";

const LOGO_SRC =
  "https://res.cloudinary.com/polad/image/upload/v1792163111/pshop_nw9at5.png";

const ShopCreate = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const { isSeller, seller } = useSelector(
    (state: any) => state.seller
  );

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  const steps = ["Shop details", "Contact", "Address", "Security"];

  const goToNextStep = () => {
    if (formRef.current?.reportValidity()) {
      setCurrentStep((step) => Math.min(step + 1, steps.length));
    }
  };

  useEffect(() => {
    if (isSeller === true && seller?._id) {
      navigate(`/shop/${seller._id}`);
    }
  }, [isSeller, seller?._id, navigate]);

  const handleImage = (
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
      toast.error("Your shop logo must be smaller than 5 MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatar(reader.result);
      }
    };

    reader.onerror = () => {
      toast.error("Unable to read the selected image.");
    };

    reader.readAsDataURL(file);
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (loading) return;

    if (password.length < 8) {
      toast.error("Your password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(
        `${server}/shop/create-shop`,
        {
          name: name.trim(),
          email: email.trim(),
          password,
          avatar,
          zipCode: zipCode.trim(),
          address: address.trim(),
          phoneNumber: phoneNumber.trim(),
        }
      );

      toast.success(
        res.data.message || "Shop created successfully!"
      );

      setName("");
      setEmail("");
      setPassword("");
      setPhoneNumber("");
      setAddress("");
      setZipCode("");
      setAvatar(null);
      setVisible(false);
      setCurrentStep(1);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Unable to create your shop account."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "h-11 w-full rounded-xl border border-[#E0E7F1] bg-[#F8FAFD] pl-12 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#FF5A1F] focus:bg-white focus:ring-4 focus:ring-orange-500/10 sm:h-12";

  const labelClass =
    "mb-1 block text-sm font-semibold text-slate-700";

  return (
    <main className="flex min-h-[100svh] flex-col justify-center bg-[#F3F6FC] p-2 sm:p-4 lg:p-5">
      <div className="mx-auto flex w-full max-w-[1460px] overflow-hidden rounded-3xl bg-white shadow-[0_25px_80px_rgba(11,45,92,0.10)]">

        {/* LEFT BRANDING PANEL */}
        <section className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-[#09234B] via-[#103B6D] to-[#15558A] p-8 text-white lg:flex xl:p-10">

          {/* Decorative shapes */}
          <div className="pointer-events-none absolute -right-24 -top-24 h-[350px] w-[350px] rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-12 -top-12 h-[250px] w-[250px] rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 h-[350px] w-[350px] rounded-full bg-orange-500/10 blur-3xl" />

          {/* Logo */}
          <div className="relative z-10">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-1.5 shadow-lg"
              aria-label="Pshop home"
            >
              <Image
                src={LOGO_SRC}
                alt="Pshop"
                width={190}
                height={58}
                priority
                className="h-9 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Main message */}
          <div className="relative z-10 my-6 max-w-[540px]">

            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-blue-100 sm:text-xs">
              <span className="h-2 w-2 rounded-full bg-[#FF8B3D]" />
              Grow your business with Pshop
            </div>

            <h1 className="text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl lg:text-5xl">
              Start selling.
              <br />
              <span className="text-[#FF8B3D]">
                Grow faster.
              </span>
            </h1>

            <p className="mt-3 max-w-[470px] text-sm leading-6 text-blue-100/90 sm:mt-4 sm:text-base">
              Create your Pshop seller account and bring your products
              to a wider audience. Manage your shop, reach more
              customers, and grow your business with ease.
            </p>

            {/* Benefits */}
            <div className="mt-5 grid grid-cols-2 gap-3">

              <div className="rounded-2xl border border-white/10 bg-white/[0.08] p-3">
                <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/15 text-[#FF8B3D]">
                  <AiOutlineShop size={24} />
                </div>

                <h3 className="font-bold">
                  Your own shop
                </h3>

                <p className="mt-1 text-xs text-blue-100/70">
                  Build your online store and showcase your products.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.08] p-3">
                <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
                  <AiOutlineCloudUpload size={24} />
                </div>

                <h3 className="font-bold">
                  Simple management
                </h3>

                <p className="mt-1 text-xs text-blue-100/70">
                  Manage your business from one place.
                </p>
              </div>

            </div>

            {/* Seller highlight */}
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.08] p-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-500/15 text-[#FF8B3D]">
                <AiOutlineInbox size={25} />
              </div>

              <div>
                <p className="font-bold">
                  Your business, your opportunity.
                </p>
                <p className="mt-1 text-xs leading-5 text-blue-100/70">
                  Take the next step towards building your online presence.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom message */}
          <div className="relative z-10 border-t border-white/15 pt-4">
            <div className="flex items-center gap-4">

              <div className="flex -space-x-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#123D6C] bg-[#FF8B3D] font-bold text-white">
                  P
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#123D6C] bg-blue-400 font-bold text-white">
                  S
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#123D6C] bg-emerald-400 font-bold text-white">
                  +
                </div>
              </div>

              <div>
                <p className="font-semibold">
                  One marketplace, endless possibilities.
                </p>

                <p className="mt-1 text-sm text-blue-100/70">
                  Start your selling journey with Pshop.
                </p>
              </div>

            </div>
          </div>
        </section>

        {/* RIGHT REGISTRATION PANEL */}
        <section className="flex w-full items-center justify-center px-5 py-6 sm:px-8 sm:py-8 lg:w-1/2 lg:px-10 lg:py-6">

          <div className="w-full max-w-[500px]">

            {/* Mobile logo */}
            <div className="mb-5 flex justify-center lg:hidden">
              <Link
                href="/"
                className="inline-flex items-center rounded-xl bg-white px-3 py-1.5"
                aria-label="Pshop home"
              >
                <Image
                  src={LOGO_SRC}
                  alt="Pshop"
                  width={190}
                  height={58}
                  priority
                  className="h-9 w-auto object-contain"
                />
              </Link>
            </div>

            {/* Heading */}
            <div className="mb-4 sm:mb-5">

              <div className="mb-3 hidden h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#FF5A1F] sm:flex">
                <AiOutlineShop size={24} />
              </div>

              <p className="mb-1 text-xs font-bold uppercase tracking-[0.15em] text-[#FF5A1F]">
                Become a seller
              </p>

              <h2 className="text-2xl font-extrabold tracking-tight text-[#0B2D5C] sm:text-3xl">
                Create your shop
              </h2>

              <p className="mt-2 text-sm leading-5 text-slate-500">
                Set up your seller account and start selling on Pshop.
              </p>
            </div>

            {/* Registration Form */}
            <form ref={formRef} onSubmit={handleSubmit} className="space-y-3">

              <div role="group" aria-label={`Step ${currentStep} of ${steps.length}: ${steps[currentStep - 1]}`} className="mb-4">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0B2D5C]">Step {currentStep} of {steps.length}</span>
                  <span className="font-medium text-slate-500">{steps[currentStep - 1]}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#FF6A00] to-[#FF451F] transition-all" style={{ width: `${(currentStep / steps.length) * 100}%` }} />
                </div>
              </div>

              {/* Shop name */}
              {currentStep === 1 && <>
              <div>
                <label htmlFor="shopName" className={labelClass}>
                  Shop name
                </label>

                <div className="relative">
                  <AiOutlineShop
                    size={20}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="shopName"
                    type="text"
                    name="name"
                    autoComplete="organization"
                    placeholder="Enter your shop name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Shop logo */}
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Shop logo <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-dashed border-[#D5DEEC] bg-[#F8FAFD] p-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E0E7F1] bg-white text-slate-400">
                    {avatar ? <img src={avatar} alt="Shop logo preview" className="h-full w-full object-cover" /> : <RxAvatar size={36} />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#0B2D5C]">Upload your shop logo</p>
                    <p className="mt-1 text-xs text-slate-500">PNG, JPG or WebP · Maximum 5 MB</p>
                  </div>
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="shrink-0 rounded-lg border border-[#D5DEEC] bg-white px-3 py-2 text-sm font-semibold text-[#0B2D5C] transition hover:border-[#FF5A1F] hover:text-[#FF5A1F]">Browse</button>
                  <input ref={fileInputRef} id="avatar" type="file" name="avatar" accept="image/jpeg,image/png,image/webp" onChange={handleImage} className="hidden" />
                </div>
              </div>
              </>}

              {/* Email and phone */}
              {currentStep === 2 && <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                <div>
                  <label htmlFor="shopEmail" className={labelClass}>
                    Email address
                  </label>

                  <div className="relative">
                    <AiOutlineMail
                      size={20}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="shopEmail"
                      type="email"
                      name="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="phoneNumber" className={labelClass}>
                    Phone number
                  </label>

                  <div className="relative">
                    <AiOutlinePhone
                      size={20}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="phoneNumber"
                      type="tel"
                      name="phoneNumber"
                      autoComplete="tel"
                      placeholder="Phone number"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

              </div>}

              {/* Address */}
              {currentStep === 3 && <>
              <div>
                <label htmlFor="address" className={labelClass}>
                  Shop address
                </label>

                <div className="relative">
                  <AiOutlineEnvironment
                    size={20}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="address"
                    type="text"
                    name="address"
                    autoComplete="street-address"
                    placeholder="Enter your shop address"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Zip code */}
              <div>
                <label htmlFor="zipCode" className={labelClass}>
                  ZIP / Postal code
                </label>

                <div className="relative">
                  <AiOutlineInbox
                    size={20}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="zipCode"
                    type="text"
                    name="zipCode"
                    autoComplete="postal-code"
                    placeholder="Enter ZIP or postal code"
                    required
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
              </>}

              {/* Password */}
              {currentStep === 4 && <>
              <div>
                <label htmlFor="password" className={labelClass}>
                  Password
                </label>

                <div className="relative">
                  <AiOutlineLock
                    size={20}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="password"
                    type={visible ? "text" : "password"}
                    name="password"
                    autoComplete="new-password"
                    placeholder="Create a strong password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#E0E7F1] bg-[#F8FAFD] pl-12 pr-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#FF5A1F] focus:bg-white focus:ring-4 focus:ring-orange-500/10 sm:h-12"
                  />

                  <button
                    type="button"
                    aria-label={
                      visible ? "Hide password" : "Show password"
                    }
                    onClick={() => setVisible((prev) => !prev)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-[#FF5A1F]"
                  >
                    {visible ? (
                      <AiOutlineEye size={21} />
                    ) : (
                      <AiOutlineEyeInvisible size={21} />
                    )}
                  </button>
                </div>

                <p className="mt-1 text-xs text-slate-400">
                  Use at least 8 characters.
                </p>
              </div>
              </>}

              <div className="flex gap-3 pt-1">
                {currentStep > 1 && <button type="button" onClick={() => setCurrentStep((step) => step - 1)} className="h-11 rounded-xl border border-[#D5DEEC] px-5 text-sm font-bold text-[#0B2D5C] transition hover:border-[#FF5A1F] sm:h-12">Back</button>}
                {currentStep < steps.length ? (
                  <button type="button" onClick={goToNextStep} className="group flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF451F] px-5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(255,90,31,0.20)] transition hover:shadow-[0_12px_25px_rgba(255,90,31,0.30)] sm:h-12">
                    Continue <AiOutlineArrowRight size={20} />
                  </button>
                ) : (
                  <button type="submit" disabled={loading} className="group flex h-11 flex-1 items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF451F] px-5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(255,90,31,0.20)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_25px_rgba(255,90,31,0.30)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:h-12">
                    {loading ? <><span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />Creating shop...</> : <>Create Seller Account<AiOutlineArrowRight size={21} className="transition-transform group-hover:translate-x-1" /></>}
                  </button>
                )}
              </div>

              {/* Login link */}
              <p className="py-1 text-center text-sm text-slate-500">
                Already have a seller account?{" "}
                <Link
                  href="/shop-login"
                  className="font-bold text-[#FF5A1F] transition hover:text-[#e64712] hover:underline"
                >
                  Sign in
                </Link>
              </p>

              {/* Security message */}
              {currentStep === 4 && <div className="flex items-start justify-center gap-2 pt-0.5 text-center">
                <AiOutlineCheckCircle
                  size={18}
                  className="mt-0.5 shrink-0 text-emerald-500"
                />

                <p className="max-w-[390px] text-xs leading-4 text-slate-400">
                  Create your seller account to establish your online
                  store, showcase your products, and reach more customers
                  on Pshop.
                </p>
              </div>}

            </form>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="hidden py-3 text-center text-xs text-slate-400 sm:block">
        © {new Date().getFullYear()} Pshop. All rights reserved.
      </footer>
    </main>
  );
};

export default ShopCreate;
