"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import axios from "axios";
import {
  AiOutlineArrowRight,
  AiOutlineCheckCircle,
  AiOutlineLock,
  AiOutlineMail,
  AiOutlineSafety,
} from "react-icons/ai";
import { Link } from "@/lib/router-compat";
import { toast } from "react-toastify";
import { server } from "@/lib/server";
import { IoMdCheckmark } from "react-icons/io";
import { FaXmark } from "react-icons/fa6";

const LOGO_SRC =
  "https://res.cloudinary.com/polad/image/upload/v1792163111/pshop_nw9at5.png";

type ForgotPasswordProps = {
  accountType?: "user" | "seller";
};

const ForgotPassword = ({ accountType = "user" }: ForgotPasswordProps) => {
  const accountPath = accountType === "seller" ? "shop" : "user";
  const loginPath = accountType === "seller" ? "/shop-login" : "/login";
  const accountNoun = accountType === "seller" ? "seller account" : "account";
  const [email, setEmail] = useState("");
  const [codeDigits, setCodeDigits] = useState<string[]>(["", "", "", "", ""]);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [done, setDone] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<
    "idle" | "checking" | "valid" | "invalid" | "error"
  >("idle");
  const codeInputs = useRef<Array<HTMLInputElement | null>>([]);
  const verificationRequest = useRef(0);

  const verifyCode = async (candidate: string) => {
    const requestId = ++verificationRequest.current;
    setVerificationStatus("checking");

    try {
      await axios.post(
        `${server}/${accountPath}/verify-reset-code`,
        { email: email.trim(), code: candidate },
        { timeout: 15_000 },
      );
      if (requestId === verificationRequest.current) {
        setVerificationStatus("valid");
      }
    } catch (error: any) {
      if (requestId !== verificationRequest.current) return;
      setVerificationStatus(
        error?.response?.status === 400 || error?.response?.status === 429
          ? "invalid"
          : "error",
      );
    }
  };

  const updateCodeDigit = (index: number, value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 5 - index);
    const nextDigits = [...codeDigits];

    if (digits.length > 1) {
      if (index === 0) nextDigits.fill("");
      digits.split("").forEach((digit, offset) => {
        nextDigits[index + offset] = digit;
      });
    } else {
      nextDigits[index] = digits;
    }

    setCodeDigits(nextDigits);
    const isComplete = nextDigits.every((digit) => /^\d$/.test(digit));

    if (isComplete) {
      void verifyCode(nextDigits.join(""));
    } else {
      verificationRequest.current += 1;
      setVerificationStatus("idle");
    }

    if (digits) {
      const nextIndex = Math.min(index + digits.length, 4);
      codeInputs.current[nextIndex]?.focus();
    }
  };

  const handleCodePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    const pastedDigits = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 5);

    if (!pastedDigits) return;
    event.preventDefault();
    updateCodeDigit(0, pastedDigits);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading) return;

    const trimmedEmail = email.trim();
    const code = codeDigits.join("");
    if (!sent && !trimmedEmail) {
      toast.error("Please enter your email address.");
      return;
    }
    if (sent && !codeDigits.every((digit) => /^\d$/.test(digit))) {
      toast.error("Enter the five-digit code from your email.");
      return;
    }
    if (sent && verificationStatus !== "valid") {
      toast.error("Wait for the code to verify before resetting your password.");
      return;
    }
    if (sent && password.length < 8) {
      toast.error("Your new password must contain at least 8 characters.");
      return;
    }
    if (sent && password !== confirmPassword) {
      toast.error("Your passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      if (!sent) {
        const { data } = await axios.post(
          `${server}/${accountPath}/forgot-password`,
          { email: trimmedEmail },
          { timeout: 30_000 },
        );
        setEmail(trimmedEmail);
        setSent(true);
        toast.success(data.message || "A reset code was sent to your email.");
      } else {
        const { data } = await axios.put(
          `${server}/${accountPath}/reset-password`,
          { email: trimmedEmail, code, password, confirmPassword },
          { timeout: 30_000 },
        );
        setDone(true);
        toast.success(data.message || "Your password has been reset.");
      }
    } catch (err: any) {
      if (sent && (err?.response?.status === 400 || err?.response?.status === 429)) {
        setVerificationStatus("invalid");
      }
      toast.error(
        err?.code === "ECONNABORTED"
          ? "The email service took too long to respond. Please try again shortly."
          : err?.response?.data?.message ||
              "Unable to process your request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#f3f6fc] p-2 sm:p-4 lg:p-5">
      {/* Background decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-blue-200/30 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-orange-200/25 blur-3xl"
      />

      <div className="relative w-full max-w-[1200px]">
        {/* Main card */}
        <div className="grid overflow-hidden rounded-3xl bg-white shadow-[0_25px_80px_-25px_rgba(15,45,90,0.20)] lg:min-h-[620px] lg:grid-cols-2">
          {/* Left branding panel */}
          <section className="relative hidden flex-col overflow-hidden bg-gradient-to-br from-[#09234a] via-[#103a6b] to-[#12518a] p-8 text-white lg:flex xl:p-10">
            {/* Decorative circles */}
            <div
              aria-hidden="true"
              className="absolute -right-28 -top-24 h-80 w-80 rounded-full border border-white/10"
            />

            <div
              aria-hidden="true"
              className="absolute -right-16 -top-12 h-64 w-64 rounded-full border border-white/10"
            />

            <div
              aria-hidden="true"
              className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-blue-400/10 blur-2xl"
            />

            {/* Brand */}
            <Link
              href="/"
              aria-label="Pshop home"
              className="relative z-10 inline-flex w-fit items-center gap-2 rounded-xl bg-white px-3 py-1.5 text-[#0b2b59] shadow-lg transition hover:-translate-y-0.5"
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

            {/* Main message */}
            <div className="relative z-10 my-auto py-6">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-blue-100 sm:text-xs">
                <span className="h-2 w-2 rounded-full bg-[#ff8a32]" />
                Account recovery
              </div>

              <h1 className="max-w-lg text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl xl:text-5xl">
                Forgot your password?
                <span className="mt-2 block text-[#ff8733]">
                  We&apos;ll help you get back.
                </span>
              </h1>

              <p className="mt-3 max-w-md text-sm leading-6 text-blue-100/90 sm:mt-4 sm:text-base">
                Getting back to your account should be simple. Follow a few
                easy steps to regain access to your {accountType === "seller"
                  ? "store, products, and marketplace business."
                  : "orders, favorite products, and personalized shopping experience."}
              </p>

              {/* Benefits */}
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.07] p-3 backdrop-blur-sm">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-400/15 text-[#ff9b49]">
                    <AiOutlineLock size={24} />
                  </span>

                  <div>
                    <p className="text-sm font-bold">Secure recovery</p>
                    <p className="mt-0.5 text-[11px] text-blue-100/70">
                      Protect your account
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.07] p-3 backdrop-blur-sm">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
                    <AiOutlineSafety size={25} />
                  </span>

                  <div>
                    <p className="text-sm font-bold">Your privacy matters</p>
                    <p className="mt-0.5 text-[11px] text-blue-100/70">
                      {accountType === "seller" ? "A safer seller account" : "A safer shopping account"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom message */}
            <div className="relative z-10 border-t border-white/15 pt-4">
              <div className="flex items-center gap-3">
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

                <div>
                  <p className="text-sm font-bold">
                    One marketplace, endless possibilities.
                  </p>
                  <p className="mt-1 text-sm text-blue-100/75">
                    Discover more with Pshop.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Right form panel */}
          <section className="flex w-full items-center justify-center px-5 py-5 sm:px-8 sm:py-8 lg:px-10 lg:py-5 xl:px-12">
            <div className="w-full max-w-[440px]">
              <div className="mb-4 flex justify-center lg:hidden">
                <Link
                  href="/"
                  aria-label="Pshop home"
                  className="inline-flex items-center rounded-xl bg-white px-3 py-1.5"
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

              {/* Form heading */}
              <div className="mb-5">
                <div className="mb-3 hidden h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#ff4d1f] sm:flex">
                  {done ? <AiOutlineCheckCircle size={24} /> : <AiOutlineLock size={24} />}
                </div>

                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#ff4d1f]">
                  {done ? "Password updated" : sent ? "Verify your email" : "Password assistance"}
                </p>

                <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#102f5d] sm:text-3xl">
                  {done ? "You're all set" : sent ? "Enter your reset code" : "Reset your password"}
                </h2>

                <p className="mt-2 text-sm leading-5 text-slate-500">
                  {done
                    ? "Your password has been changed. Sign in with your new password."
                    : sent
                      ? `Enter the five-digit code sent to ${email}, then choose a new password. The code expires in 10 minutes.`
                      : `Enter the email address associated with your Pshop ${accountNoun} and we'll send you a five-digit code.`}
                </p>
              </div>

              {done ? (
                <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-center">
                  <AiOutlineCheckCircle className="mx-auto text-emerald-600" size={28} />
                  <p className="mt-2 text-sm font-semibold text-emerald-900">
                    Your password reset is complete.
                  </p>
                  <Link
                    href={loginPath}
                    className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0a2e5c] px-5 text-sm font-bold text-white transition hover:bg-[#123f78]"
                  >
                    Back to sign in
                    <AiOutlineArrowRight size={18} />
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3">
                  {!sent ? (
                    <div>
                      <label
                        htmlFor="email"
                        className="mb-1 block text-sm font-semibold text-slate-700"
                      >
                        Email address
                      </label>

                      <div className="group relative">
                        <AiOutlineMail
                          size={21}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-[#16477f]"
                        />
                        <input
                          type="email"
                          id="email"
                          name="email"
                          autoComplete="email"
                          placeholder="you@example.com"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          disabled={loading}
                          className="h-11 w-full rounded-xl border border-slate-200 bg-[#f8fafd] pl-12 pr-4 text-sm text-[#102f5d] outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#174b85] focus:bg-white focus:ring-4 focus:ring-blue-900/5 disabled:cursor-not-allowed disabled:opacity-60 sm:h-12"
                        />
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-sm text-[#102f5d]">
                        Code sent to <span className="font-semibold">{email}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setSent(false);
                            verificationRequest.current += 1;
                            setCodeDigits(["", "", "", "", ""]);
                            setVerificationStatus("idle");
                            setPassword("");
                            setConfirmPassword("");
                          }}
                          className="ml-2 font-semibold text-[#ff4d1f] hover:underline"
                        >
                          Change
                        </button>
                      </div>

                      <div>
                        <label
                          className="mb-1 block text-sm font-semibold text-slate-700"
                        >
                          Five-digit code
                        </label>
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          {codeDigits.map((digit, index) => (
                            <input
                              key={index}
                              ref={(element) => {
                                codeInputs.current[index] = element;
                              }}
                              type="text"
                              inputMode="numeric"
                              autoComplete={index === 0 ? "one-time-code" : "off"}
                              aria-label={`Code digit ${index + 1}`}
                              maxLength={1}
                              required
                              value={digit}
                              onChange={(event) => updateCodeDigit(index, event.target.value)}
                              onPaste={handleCodePaste}
                              onKeyDown={(event) => {
                                if (event.key === "Backspace" && !digit && index > 0) {
                                  codeInputs.current[index - 1]?.focus();
                                } else if (event.key === "ArrowLeft" && index > 0) {
                                  codeInputs.current[index - 1]?.focus();
                                } else if (event.key === "ArrowRight" && index < 4) {
                                  codeInputs.current[index + 1]?.focus();
                                }
                              }}
                              disabled={loading}
                              className="h-11 min-w-0 flex-1 rounded-lg border border-slate-200 bg-[#f8fafd] text-center text-lg font-bold text-[#102f5d] outline-none transition focus:border-[#174b85] focus:bg-white focus:ring-4 focus:ring-blue-900/5 disabled:opacity-60 sm:h-12"
                            />
                          ))}
                          <div
                            aria-live="polite"
                            aria-label={
                              verificationStatus === "valid"
                                ? "Code verified"
                                : verificationStatus === "invalid"
                                  ? "Incorrect code"
                                  : verificationStatus === "checking"
                                    ? "Verifying code"
                                    : "Code not yet verified"
                            }
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border sm:h-12 sm:w-12 ${
                              verificationStatus === "valid"
                                ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                                : verificationStatus === "invalid"
                                  ? "border-rose-200 bg-rose-50 text-rose-600"
                                  : "border-slate-200 bg-slate-50 text-slate-400"
                            }`}
                          >
                            {verificationStatus === "checking" ? (
                              <span className="h-5 w-5 animate-spin rounded-full border-2 border-current/30 border-t-current" />
                            ) : verificationStatus === "valid" ? (
                              <IoMdCheckmark size={24} aria-hidden="true" />
                            ) : verificationStatus === "invalid" ? (
                              <FaXmark size={20} aria-hidden="true" />
                            ) : null}
                          </div>
                        </div>
                        <p className="mt-1 text-xs leading-4 text-slate-500" aria-live="polite">
                          {verificationStatus === "checking"
                            ? "Checking code…"
                            : verificationStatus === "valid"
                              ? "Code verified."
                              : verificationStatus === "invalid"
                                ? "Code is incorrect or has expired."
                                : verificationStatus === "error"
                                  ? "Could not verify the code. Try entering it again."
                                  : "Enter the code or paste all five digits."}
                        </p>
                      </div>

                      <div>
                        <label htmlFor="new-password" className="mb-1 block text-sm font-semibold text-slate-700">
                          New password
                        </label>
                        <input
                          id="new-password"
                          name="new-password"
                          type="password"
                          autoComplete="new-password"
                          minLength={8}
                          required
                          value={password}
                          onChange={(event) => setPassword(event.target.value)}
                          disabled={loading}
                          placeholder="At least 8 characters"
                          className="h-11 w-full rounded-xl border border-slate-200 bg-[#f8fafd] px-4 text-sm text-[#102f5d] outline-none transition placeholder:text-slate-400 focus:border-[#174b85] focus:bg-white focus:ring-4 focus:ring-blue-900/5 disabled:opacity-60 sm:h-12"
                        />
                      </div>

                      <div>
                        <label htmlFor="confirm-password" className="mb-1 block text-sm font-semibold text-slate-700">
                          Confirm new password
                        </label>
                        <input
                          id="confirm-password"
                          name="confirm-password"
                          type="password"
                          autoComplete="new-password"
                          minLength={8}
                          required
                          value={confirmPassword}
                          onChange={(event) => setConfirmPassword(event.target.value)}
                          disabled={loading}
                          placeholder="Re-enter your password"
                          className="h-11 w-full rounded-xl border border-slate-200 bg-[#f8fafd] px-4 text-sm text-[#102f5d] outline-none transition placeholder:text-slate-400 focus:border-[#174b85] focus:bg-white focus:ring-4 focus:ring-blue-900/5 disabled:opacity-60 sm:h-12"
                        />
                      </div>
                    </>
                  )}

                  <button
                    type="submit"
                    disabled={loading || (sent && verificationStatus !== "valid")}
                    className="group flex h-11 w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#ff7900] to-[#ff4526] px-5 text-sm font-bold text-white shadow-[0_10px_22px_-10px_rgba(255,85,30,0.65)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_26px_-10px_rgba(255,85,30,0.7)] disabled:cursor-not-allowed disabled:opacity-60 sm:h-12"
                  >
                    {loading ? (
                      <>
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                        {sent ? "Resetting password..." : "Sending code..."}
                      </>
                    ) : (
                      <>
                        {sent ? "Reset password" : "Send 5-digit code"}
                        <AiOutlineArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {!done && (
                <p className="my-4 text-center text-sm text-slate-500">
                  Remember your password?{" "}
                  <Link
                    href={loginPath}
                    className="font-bold text-[#ff4d1f] transition hover:text-[#e64712] hover:underline"
                  >
                    Back to sign in
                  </Link>
                </p>
              )}

              {!done && <div className="mt-4 flex items-start justify-center gap-2 text-center text-xs leading-4 text-slate-400">
                <AiOutlineSafety
                  size={17}
                  className="mt-0.5 shrink-0 text-emerald-500"
                />
                <p>
                  Your account security matters. Never share your password or
                  password reset code with anyone.
                </p>
              </div>}
            </div>
          </section>
        </div>

        {/* Footer */}
        <p className="mt-3 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} Pshop. All rights reserved.
        </p>
      </div>
    </main>
  );
};

export default ForgotPassword;
