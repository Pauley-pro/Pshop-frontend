"use client";

import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  AiOutlineArrowRight,
  AiOutlineCamera,
  AiOutlineCheckCircle,
  AiOutlineCreditCard,
  AiOutlineDelete,
  AiOutlineEnvironment,
  AiOutlineHeart,
  AiOutlineSafety,
  AiOutlineShopping,
} from "react-icons/ai";
import {
  deleteUserAddress,
  loadUser,
  updatUserAddress,
  updateUserInformation,
} from "@/redux/actions/user";
import axios from "axios";
import { server } from "@/lib/server";
import styles from "@/styles/styles";
import { toast } from "react-toastify";
import Dashboard from "./Dashboard";
import DashboardAction from "./DashboardAction";
import MyWishlist from "./MyWishlist";
import PaymentMethods from "./PaymentMethods";
import AllOrders from "./AllOrders";
import AllRefundOrders from "./AllRefundOrders";
import TrackOrder from "./TrackOrder";
import ChangePassword from "./ChangePassword";
import Address from "./Address";

const ProfileContent = ({ active, setActive }: any) => {
  const { user, error, successMessage } = useSelector((state: any) => state.user);
  const [name, setName] = useState(user && user.name);
  const [email, setEmail] = useState(user && user.email);
  const [phoneNumber, setPhoneNumber] = useState(user && user.phoneNumber);
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState<any>(null);
  const dispatch: any = useDispatch();

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch({ type: "clearErrors" });
    }
    if (successMessage) {
      toast.success(successMessage);
      dispatch({ type: "clearMessages" });
    }
  }, [error, successMessage]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(updateUserInformation(name, email, phoneNumber, password));
  };

  const handleImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (reader.readyState === 2) {
        setAvatar(reader.result);
        axios
          .put(
            `${server}/user/update-avatar`,
            { avatar: reader.result },
            { withCredentials: true }
          )
          .then((response: any) => {
            dispatch(loadUser());
            toast.success("avatar updated successfully!");
          })
          .catch((error: any) => {
            toast.error(error);
          });
      }
    };

    reader.readAsDataURL(e.target.files![0]);
  };

  return (
    <div className="w-full">
      {/* profile */}
      {active === 1 && <Dashboard setActive={setActive} />}

      {active === 8 && (
        <div className="w-full">
          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5 sm:p-7">
              <h2 className="text-xl font-extrabold text-[#0a2e5c] sm:text-2xl">
                Personal Information
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Manage your profile picture and update your personal account information.
              </p>
            </div>

            {/* Side-by-Side Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr]">

              {/* LEFT: Profile Image */}
              <div className="flex flex-col items-center justify-center border-b border-slate-100 bg-gradient-to-br from-blue-50 to-slate-50 p-6 sm:p-8 lg:border-b-0 lg:border-r">

                <div className="relative">
                  <div className="h-36 w-36 overflow-hidden rounded-full border-4 border-white shadow-lg ring-2 ring-blue-100 sm:h-40 sm:w-40">

                    <img
                      src={user?.avatar?.url || "/images/avatar-placeholder.png"}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />

                  </div>

                  {/* Camera Upload */}
                  <label
                    htmlFor="image"
                    title="Change profile picture"
                    className="absolute bottom-1 right-1 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-4 border-white bg-[#ff5a1f] text-white shadow-md transition hover:scale-105 hover:bg-[#e94b16]"
                  >
                    <AiOutlineCamera size={21} />

                    <input
                      type="file"
                      id="image"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImage}
                    />
                  </label>
                </div>

                <h3 className="mt-5 text-center text-lg font-extrabold text-[#0a2e5c]">
                  {user?.name || "Your Profile"}
                </h3>

                <p className="mt-1 text-center text-sm text-slate-500">
                  {user?.email || "Manage your profile"}
                </p>

                <span className="mt-4 rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-500 shadow-sm">
                  JPG, PNG or other image formats
                </span>

                <div className="mt-7 w-full rounded-xl border border-blue-100 bg-white p-4">
                  <div className="flex items-center gap-2">
                    <AiOutlineCamera className="text-[#ff5a1f]" size={18} />

                    <span className="text-sm font-bold text-[#0a2e5c]">
                      Profile Photo
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    Upload a clear photo so people can easily recognize your account.
                  </p>
                </div>

              </div>

              {/* RIGHT: Account Form */}
              <div className="min-w-0 p-5 sm:p-7 lg:p-8">

                <div className="mb-7">
                  <h3 className="text-lg font-extrabold text-[#0a2e5c]">
                    Account Details
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Update your personal information below.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">

                  {/* Full Name */}
                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">
                      Full Name <span className="text-rose-500">*</span>
                    </label>

                    <input
                      type="text"
                      placeholder="Enter your full name"
                      className={`${styles.input} !box-border !h-[54px] !min-h-[54px] !w-full !rounded-xl !border-slate-200 !bg-slate-50 !px-4 !text-sm !text-slate-700 outline-none transition placeholder:text-slate-400 focus:!border-[#0a2e5c] focus:!bg-white focus:!ring-4 focus:!ring-blue-50`}
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">
                      Email Address <span className="text-rose-500">*</span>
                    </label>

                    <input
                      type="email"
                      placeholder="Enter your email address"
                      className={`${styles.input} !box-border !h-[54px] !min-h-[54px] !w-full !rounded-xl !border-slate-200 !bg-slate-50 !px-4 !text-sm !text-slate-700 outline-none transition placeholder:text-slate-400 focus:!border-[#0a2e5c] focus:!bg-white focus:!ring-4 focus:!ring-blue-50`}
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">
                      Phone Number <span className="text-rose-500">*</span>
                    </label>

                    <input
                      type="tel"
                      placeholder="Enter your phone number"
                      className={`${styles.input} !box-border !h-[54px] !min-h-[54px] !w-full !rounded-xl !border-slate-200 !bg-slate-50 !px-4 !text-sm !text-slate-700 outline-none transition placeholder:text-slate-400 focus:!border-[#0a2e5c] focus:!bg-white focus:!ring-4 focus:!ring-blue-50`}
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                    />
                  </div>

                  {/* Password */}
                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">
                      Confirm with Password <span className="text-rose-500">*</span>
                    </label>

                    <input
                      type="password"
                      placeholder="Enter your account password"
                      className={`${styles.input} !box-border !h-[54px] !min-h-[54px] !w-full !rounded-xl !border-slate-200 !bg-slate-50 !px-4 !text-sm !text-slate-700 outline-none transition placeholder:text-slate-400 focus:!border-[#0a2e5c] focus:!bg-white focus:!ring-4 focus:!ring-blue-50`}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />

                    <p className="mt-2 text-xs text-slate-400">
                      Enter your password to authorize profile changes.
                    </p>
                  </div>

                  {/* Save Changes */}
                  <div className="border-t border-slate-100 pt-6">

                    <p className="mb-4 text-xs leading-5 text-slate-400">
                      Please ensure your information is accurate before saving.
                    </p>

                    <button
                      type="submit"
                      className="inline-flex h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#ff5a1f] px-8 text-sm font-extrabold text-white shadow-md shadow-orange-100 transition duration-300 hover:-translate-y-0.5 hover:bg-[#e94b16] hover:shadow-lg"
                    >
                      Save Changes
                    </button>

                  </div>

                </form>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* order */}
      {active === 2 && (
        <div>
          <AllOrders />
        </div>
      )}

      {/* Refund */}
      {active === 3 && (
        <div>
          <AllRefundOrders />
        </div>
      )}

      {/* Track order */}
      {active === 5 && (
        <div>
          <TrackOrder />
        </div>
      )}

      {/* Change Password */}
      {active === 6 && (
        <div>
          <ChangePassword />
        </div>
      )}

      {/*  user Address */}
      {active === 7 && (
        <div>
          <Address />
        </div>
      )}

      {active === 9 && <MyWishlist />}
      {active === 10 && <PaymentMethods />}
    </div>
  );
};

export default ProfileContent;
