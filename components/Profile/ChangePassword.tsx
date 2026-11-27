
"use client";

import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { server } from "@/lib/server";
import {
  FiLock,
  FiShield,
  FiEye,
  FiEyeOff,
  FiCheck,
  FiArrowRight,
} from "react-icons/fi";

const ChangePassword = () => {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const requirements = [
    {
      label: "At least 8 characters",
      met: newPassword.length >= 8,
    },
    {
      label: "New passwords match",
      met:
        confirmPassword.length > 0 &&
        newPassword === confirmPassword,
    },
    {
      label: "Different from current password",
      met:
        oldPassword.length > 0 &&
        newPassword.length > 0 &&
        oldPassword !== newPassword,
    },
  ];

  const passwordChangeHandler = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword.length < 8) {
      toast.error("Your new password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Your new password and confirmation do not match.");
      return;
    }

    if (oldPassword === newPassword) {
      toast.error(
        "Your new password must be different from your current password."
      );
      return;
    }

    try {
      setLoading(true);

      const res = await axios.put(
        `${server}/user/update-user-password`,
        {
          oldPassword,
          newPassword,
          confirmPassword,
        },
        {
          withCredentials: true,
        }
      );

      toast.success(
        res.data.success || "Password updated successfully!"
      );

      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Unable to update your password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const passwordFields = [
    {
      label: "Current Password",
      placeholder: "Enter your current password",
      description: "Enter your existing password.",
      value: oldPassword,
      setter: setOldPassword,
      visible: showOld,
      toggle: () => setShowOld(!showOld),
      autoComplete: "current-password",
    },
    {
      label: "New Password",
      placeholder: "Enter your new password",
      description: "Choose a strong password for your account.",
      value: newPassword,
      setter: setNewPassword,
      visible: showNew,
      toggle: () => setShowNew(!showNew),
      autoComplete: "new-password",
    },
    {
      label: "Confirm New Password",
      placeholder: "Confirm your new password",
      description: "Re-enter your new password.",
      value: confirmPassword,
      setter: setConfirmPassword,
      visible: showConfirm,
      toggle: () => setShowConfirm(!showConfirm),
      autoComplete: "new-password",
    },
  ];

  return (
    <div className="w-full px-3 pb-10 sm:px-5">

      {/* Page Heading */}
      <div className="mb-7 flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-[#0a2e5c]">
          <FiShield size={27} />
        </div>

        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0a2e5c] sm:text-3xl">
            Change Your Password
          </h1>

          <p className="mt-1 text-sm text-slate-500 sm:text-base">
            Manage your password and keep your account secure.
          </p>
        </div>
      </div>

      {/* Security Notice */}
      {/*
      <div className="mb-8 flex items-center gap-4 rounded-2xl border border-blue-200 bg-blue-50/70 px-5 py-5 sm:px-7">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-[#0a2e5c] shadow-sm">
          <FiLock size={27} />
        </div>

        <div>
          <h3 className="text-base font-extrabold text-[#0a2e5c]">
            Keep your account protected
          </h3>

          <p className="mt-1 text-sm leading-6 text-slate-600">
            Use a strong, unique password that you do not use on other
            websites or applications.
          </p>
        </div>
      </div>
      */}

      {/* Main Card */}
      <div className="w-full overflow-hidden rounded-[26px] border border-slate-100 bg-white shadow-[0_10px_40px_rgba(15,23,42,0.05)]">

        <div className="grid grid-cols-1 lg:grid-cols-[0.85fr_1.4fr]">

          {/* LEFT COLUMN: Illustration + Password Guidelines */}
          <div className="flex flex-col border-b border-slate-100 bg-gradient-to-br from-white via-[#f8faff] to-[#edf4ff] p-5 sm:p-8 lg:border-b-0 lg:border-r lg:p-7">

            {/* Security Illustration */}
            <div className="relative flex min-h-[280px] flex-col items-center justify-center overflow-hidden rounded-2xl">

              <div className="absolute left-5 top-8 h-24 w-24 rounded-full bg-blue-100/60 blur-2xl" />
              <div className="absolute bottom-5 right-5 h-28 w-28 rounded-full bg-orange-100/60 blur-2xl" />

              <div className="relative flex h-64 w-full max-w-[300px] items-center justify-center">

                <div className="absolute h-48 w-48 rounded-[45%] bg-blue-100/70" />

                <div className="absolute bottom-5 right-2 h-24 w-24 rounded-full bg-blue-100/70" />

                {/* Lock Illustration */}
                <div className="absolute top-8 z-10 flex flex-col items-center">
                  <div className="relative h-[75px] w-[78px]">

                    <div className="absolute left-[12px] top-0 h-[65px] w-[54px] rounded-t-full border-[11px] border-b-0 border-[#ff941b]" />

                    <div className="absolute bottom-0 h-[58px] w-[78px] rounded-xl border border-[#f59e0b] bg-gradient-to-br from-[#ffbd45] to-[#ff8b00] shadow-lg">

                      <div className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#df4b0a]" />

                      <div className="absolute left-1/2 top-[55%] h-4 w-2 -translate-x-1/2 rounded-b-full bg-[#df4b0a]" />
                    </div>
                  </div>
                </div>

                {/* Password Dots */}
                <div className="absolute bottom-[38px] left-0 z-20 flex h-14 w-[190px] items-center justify-center rounded-2xl border-2 border-blue-300 bg-white shadow-md">

                  <div className="flex items-center gap-2.5">
                    {Array.from({ length: 7 }).map((_, index) => (
                      <span
                        key={index}
                        className="h-2.5 w-2.5 rounded-full bg-blue-600"
                      />
                    ))}
                  </div>
                </div>

                {/* Verification Shield */}
                <div className="absolute bottom-5 right-4 z-30 flex h-[76px] w-[68px] items-center justify-center rounded-[24px] border-4 border-blue-500 bg-gradient-to-br from-blue-400 to-blue-700 text-white shadow-xl">
                  <FiCheck size={43} strokeWidth={4} />
                </div>

              </div>

              <div className="relative z-10 mt-1 text-center">
                <h3 className="text-lg font-extrabold text-[#0a2e5c]">
                  Your Security Comes First
                </h3>

                <p className="mx-auto mt-2 max-w-[270px] text-sm leading-6 text-slate-500">
                  Protect your account with a strong and unique password.
                </p>
              </div>
            </div>

            {/* Password Guidelines */}
            <div className="mt-6 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">

              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c]">
                  <FiShield size={21} />
                </div>

                <div>
                  <h3 className="text-sm font-extrabold text-[#0a2e5c]">
                    Password Guidelines
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    Your new password should meet these conditions.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {requirements.map((requirement) => (
                  <div
                    key={requirement.label}
                    className="flex items-center gap-3"
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition ${
                        requirement.met
                          ? "bg-emerald-500 text-white"
                          : "border border-slate-300 bg-slate-50 text-slate-400"
                      }`}
                    >
                      <FiCheck size={14} strokeWidth={3} />
                    </span>

                    <span
                      className={`text-sm ${
                        requirement.met
                          ? "font-semibold text-emerald-700"
                          : "font-medium text-slate-600"
                      }`}
                    >
                      {requirement.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-xs leading-5 text-slate-400">
                  For better security, avoid using personal information
                  or passwords you have used elsewhere.
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Password Form */}
          <div className="min-w-0 p-5 sm:p-8 lg:p-9 xl:p-10">

            {/* Form Heading */}
            <div className="mb-8">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-[#ff5a1f]">
                <FiLock size={24} />
              </div>

              <h2 className="text-xl font-extrabold text-[#0a2e5c] sm:text-2xl">
                Update Your Password
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Fill in the fields below to change your account password.
              </p>
            </div>

            {/* Password Form */}
            <form
              onSubmit={passwordChangeHandler}
              className="space-y-8"
            >

              {passwordFields.map((field) => (
                <div key={field.label}>

                  <label className="mb-3 block text-[15px] font-bold text-slate-700">
                    {field.label}
                    <span className="ml-1 text-rose-500">*</span>
                  </label>

                  {/* Larger Password Input */}
                  <div className="relative">

                    <FiLock
                      size={21}
                      className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type={field.visible ? "text" : "password"}
                      value={field.value}
                      onChange={(e) => field.setter(e.target.value)}
                      placeholder={field.placeholder}
                      autoComplete={field.autoComplete}
                      required
                      minLength={
                        field.label !== "Current Password" ? 8 : undefined
                      }
                      className="box-border !h-[58px] !min-h-[58px] w-full rounded-xl border border-slate-200 bg-white !pl-14 !pr-14 !text-[15px] font-medium leading-normal text-slate-700 outline-none transition placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 focus:!border-[#0a2e5c] focus:!ring-4 focus:!ring-blue-50"
                    />

                    <button
                      type="button"
                      onClick={field.toggle}
                      aria-label={
                        field.visible ? "Hide password" : "Show password"
                      }
                      className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-[#0a2e5c]"
                    >
                      {field.visible ? (
                        <FiEyeOff size={22} />
                      ) : (
                        <FiEye size={22} />
                      )}
                    </button>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-slate-400">
                    {field.description}
                  </p>

                </div>
              ))}

              {/* Update Button */}
              <button
                type="submit"
                disabled={loading}
                className="flex h-[58px] w-full items-center justify-center gap-3 rounded-xl bg-[#ff5a1f] px-6 text-base font-extrabold text-white shadow-lg shadow-orange-100 transition duration-300 hover:-translate-y-0.5 hover:bg-[#e94b16] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Updating Password...
                  </>
                ) : (
                  <>
                    <FiLock size={20} />
                    Update Password
                    <FiArrowRight size={19} />
                  </>
                )}
              </button>

              {/* Security Footer */}
              {/*
              <div className="flex items-center justify-center gap-2 border-t border-slate-100 pt-6 text-center">
                <FiShield size={15} className="shrink-0 text-slate-400" />

                <p className="text-xs leading-5 text-slate-400">
                  Your account security is important to us. Never share
                  your password with anyone.
                </p>
              </div>
              */}

            </form>
          </div>

        </div>
      </div>

    </div>
  );
};

export default ChangePassword;
