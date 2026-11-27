"use client";

import axios from "axios";
import React, { useEffect, useState } from "react";
import { Link, useParams } from "@/lib/router-compat";
import { server } from "@/lib/server";
import Loader from "../Layout/Loader";
import { useSelector } from "react-redux";
import {
  FiMapPin,
  FiPhone,
  FiPackage,
  FiCalendar,
  FiStar,
  FiEdit3,
  FiLogOut,
  FiShoppingBag,
  FiShield,
} from "react-icons/fi";
import { toast } from "react-toastify";

interface ShopInfoProps {
  isOwner: boolean;
}

const ShopInfo: React.FC<ShopInfoProps> = ({ isOwner }) => {
  const [data, setData] = useState<any>({});
  const [isLoading, setIsLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  const { id } = useParams();
  const { products = [] } = useSelector((state: any) => state.products);

  useEffect(() => {
    if (!id) return;

    let cancelled = false;

    const fetchShopInfo = async () => {
      setIsLoading(true);

      try {
        const response = await axios.get(
          `${server}/shop/get-shop-info/${id}`
        );

        if (!cancelled) {
          setData(response.data.shop);
        }
      } catch (error: any) {
        if (!cancelled) {
          toast.error(
            error?.response?.data?.message ??
              "Unable to load shop information."
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchShopInfo();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const totalReviews = products.reduce(
    (total: number, product: any) =>
      total + (product?.reviews?.length ?? 0),
    0
  );

  const totalRatings = products.reduce(
    (total: number, product: any) =>
      total +
      (product?.reviews ?? []).reduce(
        (sum: number, review: any) =>
          sum + (Number(review?.rating) || 0),
        0
      ),
    0
  );

  const averageRating =
    totalReviews > 0 ? (totalRatings / totalReviews).toFixed(1) : "0.0";

  const logoutHandler = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await axios.get(`${server}/shop/logout`, {
        withCredentials: true,
      });

      toast.success("Logged out successfully.");
      window.location.reload();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ?? "Unable to log out."
      );
    } finally {
      setLoggingOut(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[300px] flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (!data || !data.name) {
    return (
      <div className="p-6 text-center">
        <FiShoppingBag className="mx-auto text-4xl text-slate-300" />
        <h3 className="mt-3 font-bold text-[#0a2e5c]">
          Shop unavailable
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          We could not find this shop's information.
        </p>
      </div>
    );
  }

  const shopStats = [
    {
      label: "Products",
      value: products.length,
      icon: FiPackage,
    },
    {
      label: "Rating",
      value: averageRating,
      icon: FiStar,
    },
    {
      label: "Reviews",
      value: totalReviews,
      icon: FiShoppingBag,
    },
  ];

  return (
    <div className="overflow-hidden">
      {/* Profile banner */}
      <div className="h-24 bg-gradient-to-r from-[#0a2e5c] via-[#10477f] to-[#17619b] relative">
        <div className="absolute -top-8 -right-5 w-32 h-32 rounded-full border border-white/10" />
        <div className="absolute bottom-0 right-10 w-20 h-20 rounded-full bg-white/5" />
      </div>

      <div className="px-5 sm:px-6 pb-6">
        {/* Shop avatar */}
        <div className="-mt-12 relative z-10 flex justify-center">
          {data.avatar?.url ? (
            <img
              src={data.avatar.url}
              alt={`${data.name} shop logo`}
              className="w-24 h-24 rounded-2xl border-4 border-white object-cover shadow-md bg-white"
            />
          ) : (
            <div className="w-24 h-24 rounded-2xl border-4 border-white shadow-md bg-orange-50 flex items-center justify-center text-3xl font-bold text-[#ff5a1f]">
              {data.name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        {/* Shop name and description */}
        <div className="text-center mt-4">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <h2 className="text-xl font-bold text-[#0a2e5c]">
              {data.name}
            </h2>

            <span
              title="Shop profile"
              className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center"
            >
              <FiShield size={12} />
            </span>
          </div>

          <p className="mt-3 text-sm leading-6 text-slate-500 break-words">
            {data.description || "Welcome to our online storefront."}
          </p>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1.5 text-sm font-medium text-[#ff5a1f]">
            <FiStar className="fill-current" size={15} />
            <span>{averageRating} / 5</span>
            <span className="text-orange-300">•</span>
            <span>{totalReviews} reviews</span>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-3 gap-2 mt-6">
          {shopStats.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-center"
            >
              <Icon
                className="mx-auto mb-2 text-[#ff5a1f]"
                size={19}
              />
              <p className="text-lg font-bold text-[#0a2e5c]">
                {value}
              </p>
              <p className="text-[11px] sm:text-xs text-slate-500">
                {label}
              </p>
            </div>
          ))}
        </div>

        {/* Shop information */}
        <div className="mt-7">
          <h3 className="text-sm font-bold text-[#0a2e5c] mb-4">
            Shop Information
          </h3>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 shrink-0 rounded-xl bg-blue-50 flex items-center justify-center text-[#0a2e5c]">
                <FiMapPin size={18} />
              </span>

              <div className="min-w-0">
                <p className="text-xs text-slate-400">Shop Address</p>
                <p className="mt-1 text-sm font-medium text-slate-700 break-words">
                  {data.address || "Address not provided"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="w-10 h-10 shrink-0 rounded-xl bg-orange-50 flex items-center justify-center text-[#ff5a1f]">
                <FiPhone size={18} />
              </span>

              <div className="min-w-0">
                <p className="text-xs text-slate-400">Phone Number</p>
                <p className="mt-1 text-sm font-medium text-slate-700 break-words">
                  {data.phoneNumber || "Phone number not provided"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="w-10 h-10 shrink-0 rounded-xl bg-blue-50 flex items-center justify-center text-[#0a2e5c]">
                <FiCalendar size={18} />
              </span>

              <div className="min-w-0">
                <p className="text-xs text-slate-400">Member Since</p>
                <p className="mt-1 text-sm font-medium text-slate-700">
                  {data.createdAt
                    ? new Date(data.createdAt).toLocaleDateString(
                        "en-US",
                        {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        }
                      )
                    : "Not available"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Owner actions */}
        {isOwner && (
          <div className="mt-7 pt-5 border-t border-slate-100 space-y-3">
            <Link
              href="/settings"
              className="w-full min-h-[46px] flex items-center justify-center gap-2 rounded-xl bg-[#0a2e5c] hover:bg-[#123f76] text-white font-semibold text-sm transition-colors"
            >
              <FiEdit3 size={17} />
              Edit Shop
            </Link>

            <button
              type="button"
              onClick={logoutHandler}
              disabled={loggingOut}
              className="w-full min-h-[46px] flex items-center justify-center gap-2 rounded-xl border border-red-100 text-red-600 hover:bg-red-50 font-semibold text-sm transition-colors disabled:opacity-60"
            >
              <FiLogOut size={17} />
              {loggingOut ? "Logging out..." : "Log Out"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShopInfo;