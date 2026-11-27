"use client";

import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  AiOutlineEye,
  AiOutlineEyeInvisible,
} from "react-icons/ai";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheckCircle,
  FiLock,
  FiMail,
  FiShoppingBag,
  FiShield,
  FiTruck,
} from "react-icons/fi";
import { Link, useNavigate } from "@/lib/router-compat";
import axios from "axios";
import { server } from "@/lib/server";
import { toast } from "react-toastify";
import { loadUser } from "@/redux/actions/user";
import Image from "next/image";

const Login = () => {
  const navigate = useNavigate();
  const dispatch: any = useDispatch();

  const { isAuthenticated } = useSelector(
    (state: any) => state.user
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      await axios.post(
        `${server}/user/login-user`,
        {
          email: email.trim(),
          password,
        },
        {
          withCredentials: true,
        }
      );

      await dispatch(loadUser());

      toast.success("Welcome back! Login successful.");
      navigate("/");
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-[100svh] flex-col justify-center bg-[#f4f7fc] p-3 sm:p-4 lg:p-5">
      <div className="mx-auto grid max-w-7xl overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-[0_25px_80px_-30px_rgba(10,46,92,0.22)] lg:min-h-[620px] lg:grid-cols-2">
        {/* LEFT: Branding panel */}
        <section className="relative isolate flex min-h-0 flex-col justify-between overflow-hidden bg-gradient-to-br from-[#071f46] via-[#0a2e5c] to-[#10518c] p-4 text-white sm:min-h-[260px] sm:p-8 lg:min-h-0 lg:p-10">
          {/* Decorative circles */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full border border-white/10"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 -z-10 h-56 w-56 rounded-full bg-blue-400/10 blur-2xl"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-40 -left-24 -z-10 h-96 w-96 rounded-full bg-orange-500/15 blur-3xl"
          />

          {/* Brand */}
          <Link
            href="/"
            className="inline-flex w-fit items-center gap-2 rounded-xl bg-white px-3 py-1.5 text-[#0b2b59] shadow-lg transition hover:-translate-y-0.5"
          >
            <Image
              src="https://res.cloudinary.com/polad/image/upload/v1792163111/pshop_nw9at5.png"
              alt="Pshop logo"
              width={190}
              height={58}
              priority
              className="h-9 w-auto object-contain"
            />
          </Link>

          {/* Welcome message */}
          <div className="relative z-10 hidden py-5 sm:block sm:py-7 lg:py-0">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-blue-100 sm:text-xs">
              <span className="h-2 w-2 rounded-full bg-orange-400" />
              Your shopping journey starts here
            </div>

            <h1 className="max-w-xl text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl lg:text-5xl">
              Great to see
              <br />
              you <span className="text-orange-400">again!</span>
            </h1>

            <p className="mt-3 max-w-md text-sm leading-6 text-blue-100/85 sm:mt-4 sm:text-base sm:leading-6">
              Sign in to discover amazing deals, explore your favorite
              stores, track your orders, and enjoy a seamless shopping
              experience with Pshop.
            </p>

            {/* Benefits */}
            <div className="mt-5 hidden max-w-md grid-cols-2 gap-2 sm:grid">
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.07] p-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-500/15 text-orange-400">
                  <FiTruck size={21} />
                </div>

                <div>
                  <p className="text-sm font-bold">Easy shopping</p>
                  <p className="mt-0.5 text-[11px] text-blue-100/65">
                    Browse multiple stores
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.07] p-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
                  <FiShield size={21} />
                </div>

                <div>
                  <p className="text-sm font-bold">Secure account</p>
                  <p className="mt-0.5 text-[11px] text-blue-100/65">
                    Shop with confidence
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom message */}
          <div className="hidden items-center gap-3 border-t border-white/10 pt-4 sm:flex">
            <div className="flex -space-x-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#0a2e5c] bg-orange-400 text-xs font-bold text-white">
                P
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#0a2e5c] bg-blue-400 text-xs font-bold text-white">
                S
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#0a2e5c] bg-emerald-400 text-xs font-bold text-white">
                +
              </span>
            </div>

            <p className="text-xs leading-5 text-blue-100/75 sm:text-sm">
              <span className="block font-semibold text-white">
                One marketplace, endless possibilities.
              </span>
              Discover more with Pshop.
            </p>
          </div>
        </section>

        {/* RIGHT: Login form */}
        <section className="flex items-center justify-center bg-white px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-6">
          <div className="w-full max-w-md">
            {/* Form heading */}
            <div className="mb-5">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#ff5a1f]">
                <FiLock size={23} />
              </div>

              <p className="mb-1 text-xs font-bold uppercase tracking-[0.15em] text-[#ff5a1f]">
                Welcome back
              </p>

              <h2 className="text-2xl font-extrabold tracking-tight text-[#0a2e5c] sm:text-3xl">
                Sign in to Pshop
              </h2>

              <p className="mt-2 text-sm leading-5 text-slate-500">
                Enter your details below to access your account.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-1 block text-sm font-semibold text-slate-700"
                >
                  Email address
                </label>

                <div className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 transition focus-within:border-[#ff6a35] focus-within:bg-white focus-within:ring-4 focus-within:ring-orange-500/10">
                  <FiMail
                    size={19}
                    className="shrink-0 text-slate-400 transition group-focus-within:text-[#ff5a1f]"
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
                    className="h-12 min-w-0 w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label
                    htmlFor="password"
                    className="text-sm font-semibold text-slate-700"
                  >
                    Password
                  </label>

                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-[#ff5a1f] transition hover:text-[#e64712] sm:text-sm"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 transition focus-within:border-[#ff6a35] focus-within:bg-white focus-within:ring-4 focus-within:ring-orange-500/10">
                  <FiLock
                    size={19}
                    className="shrink-0 text-slate-400 transition group-focus-within:text-[#ff5a1f]"
                  />

                  <input
                    id="password"
                    type={visible ? "text" : "password"}
                    name="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 min-w-0 w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                  />

                  <button
                    type="button"
                    onClick={() => setVisible((prev) => !prev)}
                    aria-label={
                      visible ? "Hide password" : "Show password"
                    }
                    aria-pressed={visible}
                    className="shrink-0 rounded-lg p-1 text-slate-400 transition hover:text-[#0a2e5c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                  >
                    {visible ? (
                      <AiOutlineEye size={22} />
                    ) : (
                      <AiOutlineEyeInvisible size={22} />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember me */}
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="remember-me"
                  className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600"
                >
                  <input
                    type="checkbox"
                    id="remember-me"
                    name="remember-me"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-[#ff5a1f] focus:ring-2 focus:ring-orange-400"
                  />
                  Remember me
                </label>

                <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <FiShield size={14} />
                  Secure login
                </span>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="group flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#ff6a00] to-[#ff451f] px-5 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-orange-500/25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-500/30 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white"
                    />
                    Signing you in...
                  </>
                ) : (
                  <>
                    Sign In
                    <FiArrowRight
                      size={19}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>

              <div className="relative flex justify-center">
                <span className="bg-white px-4 text-xs text-slate-400">
                  NEW TO PSHOP?
                </span>
              </div>
            </div>

            {/* Sign up */}
            <Link
              href="/sign-up"
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#0a2e5c]/20 bg-white px-5 text-sm font-bold text-[#0a2e5c] transition hover:border-[#ff5a1f] hover:bg-orange-50/50 hover:text-[#ff5a1f]"
            >
              Create an account
              <FiArrowRight size={18} />
            </Link>

            {/* Trust note */}
            <div className="mt-4 flex items-start justify-center gap-2 text-center text-xs leading-4 text-slate-400">
              <FiCheckCircle
                size={16}
                className="mt-0.5 shrink-0 text-emerald-500"
              />
              <p>
                Your account helps you manage orders, save favorites,
                and enjoy a more personalized shopping experience.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="mx-auto mt-3 max-w-7xl text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Pshop. All rights reserved.
      </footer>
    </main>
  );
};

export default Login;
