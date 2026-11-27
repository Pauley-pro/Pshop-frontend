"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useSelector } from "react-redux";
import { useNavigate, Link } from "@/lib/router-compat";
import {
  AiOutlineEye,
  AiOutlineEyeInvisible,
  AiOutlineUser,
  AiOutlineMail,
  AiOutlineLock,
  AiOutlineArrowRight,
  AiOutlineCheckCircle,
  AiOutlineCloudUpload,
} from "react-icons/ai";
import { RxAvatar } from "react-icons/rx";
import axios from "axios";
import { toast } from "react-toastify";
import { server } from "@/lib/server";

const LOGO_SRC =
  "https://res.cloudinary.com/polad/image/upload/v1792163111/pshop_nw9at5.png";

const SignUp = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { isAuthenticated } = useSelector(
    (state: any) => state.user
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

  const handleFileInputChange = (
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
      toast.error("Your profile image must be smaller than 5 MB.");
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
        `${server}/user/create-user`,
        {
          name: name.trim(),
          email: email.trim(),
          password,
          ...(avatar ? { avatar } : {}),
        },
        { withCredentials: true }
      );

      toast.success(res.data.message || "Account created successfully!");

      setName("");
      setEmail("");
      setPassword("");
      setAvatar(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      navigate("/login");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Unable to create your account."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-[100svh] flex-col justify-center bg-[#F3F6FC] p-2 sm:p-4 lg:p-5">
      <div className="mx-auto flex w-full max-w-[1460px] overflow-hidden rounded-3xl bg-white shadow-[0_25px_80px_rgba(11,45,92,0.10)] lg:min-h-[620px]">

        {/* LEFT BRANDING PANEL */}
        <section className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-[#09234B] via-[#103B6D] to-[#15558A] p-8 text-white lg:flex xl:p-10">

          {/* Decorative background shapes */}
          <div className="pointer-events-none absolute -right-24 -top-24 h-[350px] w-[350px] rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-12 -top-12 h-[250px] w-[250px] rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 h-[350px] w-[350px] rounded-full bg-orange-500/10 blur-3xl" />

          {/* Logo */}
          <div className="relative z-10">
            <Link href="/" className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-1.5 shadow-lg" aria-label="Pshop home">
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
              Your shopping journey starts here
            </div>

            <h1 className="text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl lg:text-5xl">
              Discover more.
              <br />
              <span className="text-[#FF8B3D]">
                Shop smarter.
              </span>
            </h1>

            <p className="mt-3 max-w-[470px] text-sm leading-6 text-blue-100/90 sm:mt-4 sm:text-base">
              Create your Pshop account and explore amazing products
              from multiple vendors, discover exclusive deals, and
              enjoy a seamless shopping experience.
            </p>

            {/* Benefits */}
            <div className="mt-5 grid grid-cols-2 gap-2">

              <div className="rounded-2xl border border-white/10 bg-white/[0.08] p-3">
                <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/15 text-[#FF8B3D]">
                  <AiOutlineCloudUpload size={24} />
                </div>

                <h3 className="font-bold">Easy to get started</h3>

                <p className="mt-1 text-xs text-blue-100/70">
                  Set up your account in minutes.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.08] p-3">
                <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
                  <AiOutlineLock size={24} />
                </div>

                <h3 className="font-bold">Secure shopping</h3>

                <p className="mt-1 text-xs text-blue-100/70">
                  Enjoy shopping with confidence.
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
                  Discover more with Pshop.
                </p>
              </div>

            </div>
          </div>
        </section>

        {/* RIGHT REGISTRATION PANEL */}
        <section className="flex w-full items-center justify-center px-5 py-5 sm:px-8 sm:py-8 lg:w-1/2 lg:px-10 lg:py-5">

          <div className="w-full max-w-[480px]">

            {/* Mobile logo */}
            <div className="mb-4 flex justify-center lg:hidden">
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
            <div className="mb-5">

              <div className="mb-3 hidden h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#FF5A1F] sm:flex">
                <AiOutlineUser size={23} />
              </div>

              <p className="mb-1 text-xs font-bold uppercase tracking-[0.15em] text-[#FF5A1F]">
                Join the community
              </p>

              <h2 className="text-2xl font-extrabold tracking-tight text-[#0B2D5C] sm:text-3xl">
                Create your account
              </h2>

              <p className="mt-2 text-sm leading-5 text-slate-500">
                Sign up to discover great products
              </p>

            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-2 sm:space-y-3">

              {/* Full name */}
              <div>
                <label
                  htmlFor="name"
                  className="mb-1 block text-sm font-semibold text-slate-700"
                >
                  Full name
                </label>

                <div className="relative">
                  <AiOutlineUser
                    size={20}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="name"
                    type="text"
                    name="name"
                    autoComplete="name"
                    placeholder="Enter your full name"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#E0E7F1] bg-[#F8FAFD] pl-12 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#FF5A1F] focus:bg-white focus:ring-4 focus:ring-orange-500/10 sm:h-12"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-1 block text-sm font-semibold text-slate-700"
                >
                  Email address
                </label>

                <div className="relative">
                  <AiOutlineMail
                    size={20}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#E0E7F1] bg-[#F8FAFD] pl-12 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#FF5A1F] focus:bg-white focus:ring-4 focus:ring-orange-500/10 sm:h-12"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-1 block text-sm font-semibold text-slate-700"
                >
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

              {/* Profile image */}
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Profile photo{" "}
                  <span className="font-normal text-slate-400">
                    (optional)
                  </span>
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-dashed border-[#D5DEEC] bg-[#F8FAFD] p-3">

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E0E7F1] bg-white text-slate-400">
                    {avatar ? (
                      <img
                        src={avatar}
                        alt="Profile preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <RxAvatar size={36} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#0B2D5C]">
                      Upload your photo
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      PNG, JPG or WebP · Maximum 5 MB
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="shrink-0 rounded-lg border border-[#D5DEEC] bg-white px-3 py-2 text-sm font-semibold text-[#0B2D5C] transition hover:border-[#FF5A1F] hover:text-[#FF5A1F]"
                  >
                    Browse
                  </button>

                  <input
                    ref={fileInputRef}
                    id="avatar"
                    type="file"
                    name="avatar"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileInputChange}
                    className="hidden"
                  />

                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="group flex h-11 w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF451F] px-5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(255,90,31,0.20)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_25px_rgba(255,90,31,0.30)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:h-12"
              >
                {loading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create Account
                    <AiOutlineArrowRight
                      size={21}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>

              <p className="py-1 text-center text-sm text-slate-500">
                Already a member?{" "}
                <Link
                  href="/login"
                  className="font-bold text-[#FF5A1F] transition hover:text-[#e64712] hover:underline"
                >
                  Sign in to your account
                </Link>
              </p>

              {/* Security message */}
              <div className="flex items-start justify-center gap-2 pt-0.5 text-center">
                <AiOutlineCheckCircle
                  size={18}
                  className="mt-0.5 shrink-0 text-emerald-500"
                />

                <p className="max-w-[390px] text-xs leading-4 text-slate-400">
                  Create your account to manage your orders, save
                  favorite products, and enjoy a more personalized
                  shopping experience.
                </p>
              </div>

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

export default SignUp;
