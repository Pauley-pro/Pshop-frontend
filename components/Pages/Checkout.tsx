"use client";

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Country, State, City } from "country-state-city";
import { useNavigate } from "@/lib/router-compat";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { server } from "@/lib/server";

import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiChevronDown,
  FiCreditCard,
  FiMapPin,
  FiPackage,
  FiPercent,
  FiShield,
  FiShoppingBag,
  FiTag,
  FiTruck,
  FiUser,
} from "react-icons/fi";
import CheckoutSteps from "@/Checkout/CheckoutSteps";

const BRAND = "#0a2e5c";
const ACCENT = "#ff5a1f";

const formatCurrency = (amount: number) =>
  `$${(Number(amount) || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const inputClass =
  "mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#0a2e5c] focus:ring-4 focus:ring-blue-900/5";

const labelClass = "block text-sm font-semibold text-slate-700";

const Checkout = () => {
  const { user } = useSelector((state: any) => state.user);
  const { cart = [] } = useSelector((state: any) => state.cart);

  const navigate = useNavigate();

  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [stateCode, setStateCode] = useState("");

  const [showSavedAddresses, setShowSavedAddresses] = useState(false);
  const [selectedAddressIndex, setSelectedAddressIndex] = useState<number | null>(
    null
  );

  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const [zipCode, setZipCode] = useState("");

  const [couponCode, setCouponCode] = useState("");
  const [couponCodeData, setCouponCodeData] = useState<any>(null);
  const [discountPrice, setDiscountPrice] = useState(0);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [isContinuing, setIsContinuing] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const subTotalPrice = useMemo(
    () =>
      cart.reduce(
        (total: number, item: any) =>
          total +
          Math.max(0, Number(item.qty) || 0) *
          Math.max(0, Number(item.discountPrice) || 0),
        0
      ),
    [cart]
  );

  // Preserves your existing 10% shipping calculation.
  const shipping = subTotalPrice * 0.1;

  const appliedDiscount = Math.min(
    Math.max(0, Number(discountPrice) || 0),
    subTotalPrice
  );

  const totalPrice = Math.max(
    0,
    subTotalPrice + shipping - appliedDiscount
  );

  const totalItems = cart.reduce(
    (total: number, item: any) =>
      total + Math.max(0, Number(item.qty) || 0),
    0
  );

  const countryOptions = useMemo(() => Country.getAllCountries(), []);

  const stateOptions = useMemo(
    () => (country ? State.getStatesOfCountry(country) : []),
    [country]
  );

  const cityOptions = useMemo(
    () =>
      country && stateCode
        ? City.getCitiesOfState(country, stateCode)
        : [],
    [country, stateCode]
  );

  const selectedCountry = countryOptions.find(
    (item) => item.isoCode === country
  );

  const selectedState = stateOptions.find(
    (item) => item.isoCode === stateCode
  );

  const clearAppliedCoupon = () => {
    setCouponCodeData(null);
    setDiscountPrice(0);
  };

  const handleCountryChange = (value: string) => {
    setCountry(value);
    setStateCode("");
    setCity("");
    setSelectedAddressIndex(null);
  };

  const handleStateChange = (value: string) => {
    setStateCode(value);
    setCity("");
    setSelectedAddressIndex(null);
  };

  const selectSavedAddress = (item: any, index: number) => {
    setAddress1(item.address1 || "");
    setAddress2(item.address2 || "");
    setZipCode(String(item.zipCode || ""));
    setCountry(item.country || "");
    setStateCode(item.state || item.stateCode || "");
    setCity(item.city || "");
    setSelectedAddressIndex(index);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const enteredCode = couponCode.trim();

    if (!enteredCode) {
      toast.error("Please enter a coupon code.");
      return;
    }

    setIsApplyingCoupon(true);

    try {
      const response = await axios.get(
        `${server}/coupon/get-coupon-value/${encodeURIComponent(enteredCode)}`
      );

      const coupon = response.data?.couponCode;

      if (!coupon) {
        clearAppliedCoupon();
        toast.error("This coupon code does not exist.");
        return;
      }

      const shopId = coupon.shopId;
      const couponValue = Number(coupon.value);

      if (
        !Number.isFinite(couponValue) ||
        couponValue <= 0 ||
        couponValue > 100
      ) {
        clearAppliedCoupon();
        toast.error("This coupon has an invalid discount value.");
        return;
      }

      const shopItems = cart.filter(
        (item: any) => String(item.shopId) === String(shopId)
      );

      if (shopItems.length === 0) {
        clearAppliedCoupon();
        toast.error("This coupon is not valid for any shop in your cart.");
        return;
      }

      const shopSubtotal = shopItems.reduce(
        (total: number, item: any) =>
          total +
          Math.max(0, Number(item.qty) || 0) *
          Math.max(0, Number(item.discountPrice) || 0),
        0
      );

      const minimum = Number(coupon.minAmount);
      const maximum = Number(coupon.maxAmount);

      if (
        coupon.minAmount != null &&
        coupon.minAmount !== "" &&
        Number.isFinite(minimum) &&
        shopSubtotal < minimum
      ) {
        toast.error(
          `This coupon requires a minimum order of ${formatCurrency(minimum)}.`
        );
        return;
      }

      if (
        coupon.maxAmount != null &&
        coupon.maxAmount !== "" &&
        Number.isFinite(maximum) &&
        shopSubtotal > maximum
      ) {
        toast.error(
          `This coupon is only valid for orders up to ${formatCurrency(maximum)}.`
        );
        return;
      }

      const selectedProducts =
        coupon.selectedProduct ?? coupon.selectedProducts;

      const selectedNames = selectedProducts
        ? String(selectedProducts)
          .split(",")
          .map((name: string) => name.trim().toLowerCase())
          .filter(Boolean)
        : [];

      const eligibleItems =
        selectedNames.length === 0
          ? shopItems
          : shopItems.filter((item: any) =>
            selectedNames.includes(String(item.name || "").toLowerCase())
          );

      if (eligibleItems.length === 0) {
        toast.error(
          `This coupon only applies to these products: ${selectedNames.join(", ")}.`
        );
        return;
      }

      const eligibleSubtotal = eligibleItems.reduce(
        (total: number, item: any) =>
          total +
          Math.max(0, Number(item.qty) || 0) *
          Math.max(0, Number(item.discountPrice) || 0),
        0
      );

      const calculatedDiscount = (eligibleSubtotal * couponValue) / 100;

      setDiscountPrice(calculatedDiscount);
      setCouponCodeData(coupon);
      setCouponCode("");

      toast.success(`${couponValue}% discount applied successfully!`);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
        "Unable to validate this coupon. Please try again."
      );
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const paymentSubmit = () => {
    if (!cart.length) {
      toast.error("Your cart is empty.");
      return;
    }

    if (
      !user?.name ||
      !user?.email
    ) {
      toast.error("Please sign in with your account before checkout.");
      return;
    }

    if (
      !address1.trim() ||
      !zipCode.trim() ||
      !country ||
      !city
    ) {
      toast.error("Please complete your delivery address.");
      return;
    }

    const shippingAddress = {
      address1: address1.trim(),
      address2: address2.trim(),
      zipCode: zipCode.trim(),
      country,
      city,
      state: stateCode,
    };

    const orderData = {
      cart,
      totalPrice: totalPrice.toFixed(2),
      subTotalPrice: subTotalPrice.toFixed(2),
      shipping: shipping.toFixed(2),
      discountPrice: appliedDiscount.toFixed(2),
      couponCode: couponCodeData?.name || "",
      shippingAddress,
      user,
    };

    try {
      localStorage.setItem("latestOrder", JSON.stringify(orderData));
      setIsContinuing(true);
      navigate("/payment");
    } catch {
      toast.error("Unable to save your order details. Please try again.");
      setIsContinuing(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f5f7fb] pb-12">
      {/* Page header */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#ff5a1f]">
              Pshop Checkout
            </p>

            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0a2e5c] sm:text-3xl">
              Complete your order
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Confirm your delivery information and review your purchase.
            </p>
          </div>

          <div className="hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 sm:flex">
            <FiShield size={16} />
            Secure checkout
          </div>
        </div>
      </div>

      <br />
      <br />
        <CheckoutSteps active={1} />

      {cart.length === 0 ? (
        <div className="mx-auto max-w-[700px] px-4 py-20 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-50 text-[#0a2e5c]">
            <FiShoppingBag size={34} />
          </div>

          <h2 className="mt-5 text-2xl font-extrabold text-[#0a2e5c]">
            Your cart is empty
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Add products to your cart before proceeding to checkout.
          </p>

          <button
            type="button"
            onClick={() => navigate("/")}
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl px-6 text-sm font-bold text-white transition hover:brightness-110"
            style={{ backgroundColor: ACCENT }}
          >
            <FiArrowLeft size={16} />
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-start gap-6 px-4 pt-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_370px] lg:gap-8 lg:px-8">
          {/* LEFT: DELIVERY INFORMATION */}
          <section className="min-w-0 space-y-5">
            {/* Shipping address */}
            <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c]">
                  <FiMapPin size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-extrabold text-[#0a2e5c]">
                    Delivery information
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Where should we deliver your order?
                  </p>
                </div>
              </div>

              <div className="p-5 sm:p-7">
                {/* Customer information */}
                <div className="mb-6">
                  <div className="mb-4 flex items-center gap-2">
                    <FiUser size={17} className="text-[#ff5a1f]" />
                    <h3 className="text-sm font-bold text-slate-800">
                      Contact details
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <ReadOnlyField
                      label="Full name"
                      value={user?.name || ""}
                      placeholder="Your full name"
                    />

                    <ReadOnlyField
                      label="Email address"
                      value={user?.email || ""}
                      placeholder="Your email address"
                    />

                    <ReadOnlyField
                      label="Phone number"
                      value={user?.phoneNumber || ""}
                      placeholder="Your phone number"
                    />
                  </div>
                </div>

                <div className="mb-6 border-t border-slate-100" />

                {/* Address fields */}
                <div className="mb-4 flex items-center gap-2">
                  <FiMapPin size={17} className="text-[#ff5a1f]" />
                  <h3 className="text-sm font-bold text-slate-800">
                    Shipping address
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="country" className={labelClass}>
                      Country <span className="text-red-500">*</span>
                    </label>

                    <div className="relative">
                      <select
                        id="country"
                        required
                        value={country}
                        onChange={(event) =>
                          handleCountryChange(event.target.value)
                        }
                        className={`${inputClass} appearance-none pr-10`}
                      >
                        <option value="">Select your country</option>

                        {countryOptions.map((item) => (
                          <option key={item.isoCode} value={item.isoCode}>
                            {item.name}
                          </option>
                        ))}
                      </select>

                      <FiChevronDown className="pointer-events-none absolute right-3 top-[25px] text-slate-400" />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="state" className={labelClass}>
                      State / Province
                    </label>

                    <div className="relative">
                      <select
                        id="state"
                        value={stateCode}
                        disabled={!country || stateOptions.length === 0}
                        onChange={(event) =>
                          handleStateChange(event.target.value)
                        }
                        className={`${inputClass} appearance-none pr-10 disabled:cursor-not-allowed disabled:bg-slate-50`}
                      >
                        <option value="">
                          {stateOptions.length
                            ? "Select state or province"
                            : "Select a country first"}
                        </option>

                        {stateOptions.map((item) => (
                          <option key={item.isoCode} value={item.isoCode}>
                            {item.name}
                          </option>
                        ))}
                      </select>

                      <FiChevronDown className="pointer-events-none absolute right-3 top-[25px] text-slate-400" />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="city" className={labelClass}>
                      City <span className="text-red-500">*</span>
                    </label>

                    {cityOptions.length > 0 ? (
                      <div className="relative">
                        <select
                          id="city"
                          required
                          value={city}
                          onChange={(event) => setCity(event.target.value)}
                          className={`${inputClass} appearance-none pr-10`}
                        >
                          <option value="">Select your city</option>

                          {cityOptions.map((item, index) => (
                            <option
                              key={`${item.name}-${index}`}
                              value={item.name}
                            >
                              {item.name}
                            </option>
                          ))}
                        </select>

                        <FiChevronDown className="pointer-events-none absolute right-3 top-[25px] text-slate-400" />
                      </div>
                    ) : (
                      <input
                        id="city"
                        type="text"
                        required
                        value={city}
                        onChange={(event) => setCity(event.target.value)}
                        placeholder="Enter your city"
                        className={inputClass}
                      />
                    )}
                  </div>

                  <div>
                    <label htmlFor="postal-code" className={labelClass}>
                      Postal / ZIP code <span className="text-red-500">*</span>
                    </label>

                    <input
                      id="postal-code"
                      type="text"
                      required
                      value={zipCode}
                      onChange={(event) => setZipCode(event.target.value)}
                      placeholder="Enter postal code"
                      className={inputClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="address1" className={labelClass}>
                      Street address <span className="text-red-500">*</span>
                    </label>

                    <input
                      id="address1"
                      type="text"
                      required
                      autoComplete="street-address"
                      value={address1}
                      onChange={(event) => setAddress1(event.target.value)}
                      placeholder="House number and street name"
                      className={inputClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="address2" className={labelClass}>
                      Apartment, suite, landmark{" "}
                      <span className="font-normal text-slate-400">
                        (optional)
                      </span>
                    </label>

                    <input
                      id="address2"
                      type="text"
                      value={address2}
                      onChange={(event) => setAddress2(event.target.value)}
                      placeholder="Apartment, unit, landmark, etc."
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Saved addresses */}
                {user?.addresses?.length > 0 && (
                  <div className="mt-6 border-t border-slate-100 pt-5">
                    <button
                      type="button"
                      onClick={() =>
                        setShowSavedAddresses(!showSavedAddresses)
                      }
                      className="flex w-full items-center justify-between gap-3 text-left"
                    >
                      <span className="flex items-center gap-2 text-sm font-bold text-[#0a2e5c]">
                        <FiMapPin size={17} />
                        Use a saved address
                      </span>

                      <FiChevronDown
                        size={18}
                        className={`text-slate-400 transition ${showSavedAddresses ? "rotate-180" : ""
                          }`}
                      />
                    </button>

                    {showSavedAddresses && (
                      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {user.addresses.map((item: any, index: number) => {
                          const isSelected = selectedAddressIndex === index;

                          return (
                            <button
                              key={`${item.addressType || "address"}-${index}`}
                              type="button"
                              onClick={() => selectSavedAddress(item, index)}
                              className={`rounded-xl border p-4 text-left transition ${isSelected
                                  ? "border-[#0a2e5c] bg-blue-50/60 ring-2 ring-blue-900/5"
                                  : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                                }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-bold text-slate-800">
                                  {item.addressType || `Address ${index + 1}`}
                                </span>

                                {isSelected && (
                                  <FiCheck
                                    size={17}
                                    className="text-[#0a2e5c]"
                                  />
                                )}
                              </div>

                              <p className="mt-2 text-xs leading-5 text-slate-500">
                                {item.address1}
                                {item.address2
                                  ? `, ${item.address2}`
                                  : ""}
                                {item.city ? `, ${item.city}` : ""}
                                {item.zipCode ? ` ${item.zipCode}` : ""}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </article>

            {/* Delivery information notice */}
            <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 sm:p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0a2e5c] shadow-sm">
                <FiTruck size={20} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#0a2e5c]">
                  Delivery details
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-600">
                  Please make sure your address and contact information are
                  correct before continuing to payment.
                </p>
              </div>
            </div>
          </section>

          {/* RIGHT: STICKY ORDER SUMMARY */}
          <aside className="min-w-0 lg:sticky lg:top-6">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {/* Summary header */}
              <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c]">
                    <FiShoppingBag size={21} />
                  </div>

                  <div>
                    <h2 className="text-lg font-extrabold text-[#0a2e5c]">
                      Order Summary
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      {totalItems} {totalItems === 1 ? "item" : "items"} in
                      your order
                    </p>
                  </div>
                </div>
              </div>

              {/* Product listing */}
              <div className="max-h-[320px] space-y-4 overflow-y-auto border-b border-slate-100 px-5 py-5 sm:px-6">
                {cart.map((item: any, index: number) => (
                  <div
                    key={item._id || item.id || index}
                    className="flex items-center gap-3"
                  >
                    <div className="relative flex h-[66px] w-[66px] shrink-0 items-center justify-center rounded-xl bg-[#f5f7fb]">
                      {item.images?.[0]?.url ? (
                        <img
                          src={item.images[0].url}
                          alt={item.name || "Product"}
                          className="h-full w-full rounded-xl object-contain p-1.5"
                        />
                      ) : (
                        <FiPackage size={25} className="text-slate-300" />
                      )}

                      <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0a2e5c] px-1 text-[10px] font-bold text-white ring-2 ring-white">
                        {item.qty}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-xs font-bold leading-5 text-slate-800">
                        {item.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Qty: {item.qty}
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-bold text-[#0a2e5c]">
                      {formatCurrency(
                        (Number(item.discountPrice) || 0) *
                        (Number(item.qty) || 0)
                      )}
                    </p>
                  </div>
                ))}
              </div>

              {/* Coupon */}
              <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
                <div className="mb-3 flex items-center gap-2">
                  <FiTag size={17} className="text-[#ff5a1f]" />

                  <h3 className="text-sm font-bold text-slate-800">
                    Discount code
                  </h3>
                </div>

                {couponCodeData ? (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <FiCheck
                        size={17}
                        className="shrink-0 text-emerald-600"
                      />

                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-emerald-800">
                          {couponCodeData.name}
                        </p>

                        <p className="mt-0.5 text-xs text-emerald-700">
                          {couponCodeData.value}% discount applied
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        clearAppliedCoupon();
                        toast.info("Coupon removed.");
                      }}
                      className="shrink-0 text-xs font-semibold text-red-500 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-3">
                    <div className="relative">
                      <FiPercent
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        type="text"
                        value={couponCode}
                        onChange={(event) =>
                          setCouponCode(event.target.value)
                        }
                        placeholder="Enter coupon code"
                        className={`${inputClass} mt-0 pl-9 uppercase`}
                        aria-label="Coupon code"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isApplyingCoupon}
                      className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#0a2e5c]/20 bg-blue-50 text-sm font-bold text-[#0a2e5c] transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isApplyingCoupon ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-blue-200 border-t-[#0a2e5c]" />
                          Applying...
                        </>
                      ) : (
                        "Apply Discount"
                      )}
                    </button>
                  </form>
                )}
              </div>

              {/* Price breakdown */}
              <div className="space-y-4 px-5 py-5 sm:px-6">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-500">Subtotal</span>

                  <span className="font-semibold text-slate-800">
                    {formatCurrency(subTotalPrice)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-1.5 text-slate-500">
                    Shipping
                  </span>

                  <span className="font-semibold text-slate-800">
                    {formatCurrency(shipping)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-500">Discount</span>

                  <span
                    className={`font-semibold ${appliedDiscount > 0
                        ? "text-emerald-600"
                        : "text-slate-500"
                      }`}
                  >
                    {appliedDiscount > 0
                      ? `−${formatCurrency(appliedDiscount)}`
                      : formatCurrency(0)}
                  </span>
                </div>

                <div className="border-t border-dashed border-slate-200 pt-4">
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-[#f5f8fd] p-4">
                    <div>
                      <p className="text-sm font-bold text-[#0a2e5c]">
                        Total
                      </p>

                      <p className="mt-1 text-[11px] text-slate-500">
                        Final amount before payment
                      </p>
                    </div>

                    <span className="text-xl font-extrabold tracking-tight text-[#0a2e5c]">
                      {formatCurrency(totalPrice)}
                    </span>
                  </div>
                </div>

                {/* Continue to payment */}
                <button
                  type="button"
                  onClick={paymentSubmit}
                  disabled={isContinuing}
                  className="flex h-[49px] w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold text-white shadow-lg shadow-orange-500/15 transition hover:-translate-y-0.5 hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
                  style={{
                    background: "linear-gradient(110deg, #ff5a1f, #ff751a)",
                  }}
                >
                  {isContinuing ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Continuing...
                    </>
                  ) : (
                    <>
                      Continue to Payment
                      <FiArrowRight size={17} />
                    </>
                  )}
                </button>

                <div className="flex items-start justify-center gap-2 text-center text-[11px] leading-5 text-slate-400">
                  <FiShield size={15} className="mt-0.5 shrink-0" />

                  <p>
                    Your order details are saved securely for the next step.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate("/cart")}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-semibold text-[#0a2e5c] transition hover:bg-slate-50"
                >
                  <FiArrowLeft size={15} />
                  Return to Cart
                </button>
              </div>
            </div>

            {/* Payment stage reminder */}
            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <FiCreditCard size={18} />
              </div>

              <div>
                <p className="text-xs font-bold text-slate-800">
                  Payment comes next
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Review your details, then continue to your existing payment
                  page to complete the purchase.
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
};
/* =====================================================
   READ-ONLY CUSTOMER INFORMATION
===================================================== */

const ReadOnlyField = ({
  label,
  value,
  placeholder,
}: {
  label: string;
  value: string;
  placeholder: string;
}) => (
  <div>
    <label className={labelClass}>{label}</label>

    <input
      type="text"
      value={value}
      readOnly
      placeholder={placeholder}
      className={`${inputClass} cursor-not-allowed bg-slate-50 text-slate-600`}
    />
  </div>
);

export default Checkout;