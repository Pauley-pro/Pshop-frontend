"use client";

import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { toast } from "react-toastify";
import {
  FiArrowDownLeft,
  FiArrowUpRight,
  FiCheckCircle,
  FiChevronRight,
  FiClock,
  FiCreditCard,
  FiDollarSign,
  FiLock,
  FiPlus,
  FiRefreshCw,
  FiShield,
  FiTrash2,
  FiX,
  FiAlertCircle,
  FiGlobe,
  FiUser,
  FiHash,
  FiMapPin,
  FiLoader,
} from "react-icons/fi";
import { FaWallet } from "react-icons/fa";
import { FaLandmark } from "react-icons/fa6";

import { server } from "@/lib/server";
import { getAllOrdersOfShop } from "@/redux/actions/order";
import { loadSeller } from "@/redux/actions/user";

type BankInfo = {
  bankName: string;
  bankCountry: string;
  bankSwiftCode: string;
  bankAccountNumber: string;
  bankHolderName: string;
  bankAddress: string;
};

const initialBankInfo: BankInfo = {
  bankName: "",
  bankCountry: "",
  bankSwiftCode: "",
  bankAccountNumber: "",
  bankHolderName: "",
  bankAddress: "",
};

const MINIMUM_WITHDRAWAL = 50;

const money = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);

const maskAccountNumber = (accountNumber: string | number | undefined) => {
  if (accountNumber === undefined || accountNumber === null) return "Not provided";

  const account = String(accountNumber);

  if (!account) return "Not provided";

  return `${"•".repeat(Math.max(0, account.length - 4))}${account.slice(-4)}`;
};

const getErrorMessage = (error: any, fallback: string) =>
  error?.response?.data?.message || error?.message || fallback;

const ShopWithDrawMoney = () => {
  const dispatch: any = useDispatch();

  const { seller } = useSelector((state: any) => state.seller);

  const [activeModal, setActiveModal] = useState<
    "withdraw" | "bank" | "delete" | null
  >(null);

  const [bankInfo, setBankInfo] = useState<BankInfo>(initialBankInfo);
  const [withdrawAmount, setWithdrawAmount] = useState("50");
  const [selectedPayoutMethod, setSelectedPayoutMethod] = useState<"bank" | "stripe">("bank");
  const [stripeCountry, setStripeCountry] = useState("NG");

  const [savingBank, setSavingBank] = useState(false);
  const [submittingWithdrawal, setSubmittingWithdrawal] = useState(false);
  const [deletingBank, setDeletingBank] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [connectingStripe, setConnectingStripe] = useState(false);

  const availableBalance = Number(seller?.availableBalance ?? 0);
  const safeBalance =
    Number.isFinite(availableBalance) && availableBalance > 0
      ? availableBalance
      : 0;

  const hasBankMethod = Boolean(
    seller?.withdrawMethod?.bankName &&
      seller?.withdrawMethod?.bankAccountNumber
  );
  const stripeAccount = seller?.stripeAccount;
  const hasStripeMethod = Boolean(
    stripeAccount?.id && stripeAccount?.payoutsEnabled && stripeAccount?.transfersActive
  );
  const canWithdraw = hasBankMethod || hasStripeMethod;

  const parsedAmount = Number(withdrawAmount);
  const isAmountValid =
    withdrawAmount.trim() !== "" &&
    Number.isFinite(parsedAmount) &&
    parsedAmount >= MINIMUM_WITHDRAWAL &&
    parsedAmount <= safeBalance;

  useEffect(() => {
    if (seller?._id) {
      dispatch(getAllOrdersOfShop(seller._id));
    }
  }, [dispatch, seller?._id]);

  useEffect(() => {
    if (!stripeAccount?.id) return;

    axios
      .get(`${server}/withdraw/stripe/account-status`, { withCredentials: true })
      .then(() => dispatch(loadSeller()))
      .catch((error: any) => {
        toast.error(getErrorMessage(error, "Unable to refresh Stripe status."));
      });
  // Check Stripe verification status whenever a linked seller account is loaded.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stripeAccount?.id]);

  const closeModal = () => {
    if (savingBank || submittingWithdrawal || deletingBank) return;
    setActiveModal(null);
  };

  const refreshSeller = async () => {
    setRefreshing(true);

    try {
      await dispatch(loadSeller());
      toast.success("Wallet information refreshed.");
    } catch {
      toast.error("Unable to refresh wallet information.");
    } finally {
      setRefreshing(false);
    }
  };

  const handleBankInput = (
    field: keyof BankInfo,
    value: string
  ) => {
    setBankInfo((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const connectStripe = async () => {
    if (connectingStripe) return;
    setConnectingStripe(true);

    try {
      const { data } = await axios.post(
        `${server}/withdraw/stripe/onboarding-link`,
        { country: stripeAccount?.country || stripeCountry },
        { withCredentials: true }
      );
      if (!data?.url) throw new Error("Stripe did not return an onboarding link.");
      window.location.assign(data.url);
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Unable to connect Stripe."));
      setConnectingStripe(false);
    }
  };

  const openWithdrawModal = () => {
    setSelectedPayoutMethod(hasBankMethod ? "bank" : hasStripeMethod ? "stripe" : "bank");
    setActiveModal("withdraw");
  };

  const handleBankSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (savingBank) return;

    setSavingBank(true);

    const withdrawMethod = {
      bankName: bankInfo.bankName.trim(),
      bankCountry: bankInfo.bankCountry.trim(),
      bankSwiftCode: bankInfo.bankSwiftCode.trim(),
      bankAccountNumber: bankInfo.bankAccountNumber.trim(),
      bankHolderName: bankInfo.bankHolderName.trim(),
      bankAddress: bankInfo.bankAddress.trim(),
    };

    try {
      await axios.put(
        `${server}/shop/update-payment-methods`,
        { withdrawMethod },
        { withCredentials: true }
      );

      await dispatch(loadSeller());

      toast.success("Payout method saved successfully.");
      setBankInfo(initialBankInfo);
      setActiveModal(null);
    } catch (error: any) {
      toast.error(
        getErrorMessage(error, "Unable to save your payout method.")
      );
    } finally {
      setSavingBank(false);
    }
  };

  const deleteHandler = async () => {
    if (deletingBank) return;

    setDeletingBank(true);

    try {
      await axios.delete(`${server}/shop/delete-withdraw-method`, {
        withCredentials: true,
      });

      await dispatch(loadSeller());

      toast.success("Payout method deleted successfully.");
      setActiveModal(null);
    } catch (error: any) {
      toast.error(
        getErrorMessage(error, "Unable to delete your payout method.")
      );
    } finally {
      setDeletingBank(false);
    }
  };

  const withdrawHandler = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (submittingWithdrawal) return;

    if (selectedPayoutMethod === "bank" && !hasBankMethod) {
      toast.error("Please add a payout method before withdrawing.");
      setActiveModal("bank");
      return;
    }

    if (selectedPayoutMethod === "stripe" && !hasStripeMethod) {
      toast.error("Complete Stripe onboarding before requesting a Stripe withdrawal.");
      return;
    }

    if (selectedPayoutMethod === "bank" && !hasBankMethod && !hasStripeMethod) {
      toast.error("Connect a bank account or Stripe before withdrawing.");
      return;
    }

    if (!isAmountValid) {
      toast.error(
        `Enter an amount between ${money(MINIMUM_WITHDRAWAL)} and ${money(safeBalance)}.`
      );
      return;
    }

    setSubmittingWithdrawal(true);

    try {
      await axios.post(
        `${server}/withdraw/create-withdraw-request`,
        { amount: parsedAmount, method: selectedPayoutMethod },
        { withCredentials: true }
      );

      toast.success("Withdrawal request submitted successfully.");
      setActiveModal(null);

      // Refresh the seller balance after submitting the request.
      await dispatch(loadSeller());
    } catch (error: any) {
      toast.error(
        getErrorMessage(error, "Unable to submit your withdrawal request.")
      );
    } finally {
      setSubmittingWithdrawal(false);
    }
  };

  const setQuickAmount = (amount: number) => {
    setWithdrawAmount(String(amount));
  };

  const inputClass =
    "mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#0a2e5c] focus:bg-white focus:ring-4 focus:ring-blue-950/5";

  const labelClass =
    "text-sm font-semibold text-slate-700";

  const bankFields: {
    name: keyof BankInfo;
    label: string;
    placeholder: string;
    icon: React.ReactNode;
    autoComplete?: string;
    maxLength?: number;
  }[] = [
    {
      name: "bankName",
      label: "Bank name",
      placeholder: "e.g. First National Bank",
      icon: <FaLandmark />,
      autoComplete: "organization",
    },
    {
      name: "bankCountry",
      label: "Bank country",
      placeholder: "Enter bank country",
      icon: <FiGlobe />,
      autoComplete: "country-name",
    },
    {
      name: "bankSwiftCode",
      label: "SWIFT / BIC code",
      placeholder: "Enter SWIFT code",
      icon: <FiHash />,
      maxLength: 20,
    },
    {
      name: "bankAccountNumber",
      label: "Bank account number",
      placeholder: "Enter account number",
      icon: <FiCreditCard />,
      autoComplete: "off",
      maxLength: 34,
    },
    {
      name: "bankHolderName",
      label: "Account holder name",
      placeholder: "Name on the bank account",
      icon: <FiUser />,
      autoComplete: "name",
    },
    {
      name: "bankAddress",
      label: "Bank address",
      placeholder: "Enter bank address",
      icon: <FiMapPin />,
      autoComplete: "street-address",
    },
  ];

  return (
    <main className="min-h-screen w-full min-w-0 bg-[#f5f7fb] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1450px] space-y-7">
        {/* Page heading */}
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-orange-600">
              <span className="h-0.5 w-7 rounded-full bg-orange-500" />
              Seller finances
            </div>

            <h1 className="text-2xl font-black tracking-tight text-[#0a2e5c] sm:text-3xl lg:text-4xl">
              Wallet & Payouts
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
              Manage your available earnings, payout details, and withdrawal
              requests from one place.
            </p>
          </div>

          <button
            type="button"
            onClick={refreshSeller}
            disabled={refreshing}
            className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-[#0a2e5c]/30 hover:text-[#0a2e5c] disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
          >
            <FiRefreshCw
              className={refreshing ? "animate-spin" : ""}
              size={16}
            />
            Refresh balance
          </button>
        </header>

        {/* Wallet hero */}
        <section className="relative overflow-hidden rounded-[28px] bg-[#0a2e5c] p-6 text-white shadow-xl shadow-blue-950/10 sm:p-8 lg:p-10">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[36px] border-white/[0.04]" />
          <div className="pointer-events-none absolute -bottom-32 right-24 h-80 w-80 rounded-full bg-blue-400/10 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-orange-400 via-orange-500 to-transparent" />

          <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/10">
                  <FaWallet size={22} />
                </span>

                <div>
                  <p className="text-sm font-medium text-blue-100">
                    Available balance
                  </p>
                  <p className="text-xs text-blue-200/70">
                    Funds currently available for withdrawal
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-baseline gap-3">
                <h2 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
                  {money(safeBalance)}
                </h2>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-200">
                  <FiCheckCircle size={13} />
                  Wallet balance
                </span>
              </div>

              <p className="mt-4 max-w-lg text-sm leading-6 text-blue-100/75">
                Request a payout to your saved bank account or connected Stripe account.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:min-w-[210px] lg:flex-col">
              <button
                type="button"
                onClick={() => {
                  if (safeBalance < MINIMUM_WITHDRAWAL) {
                    toast.error(
                      `You need at least ${money(MINIMUM_WITHDRAWAL)} to withdraw.`
                    );
                    return;
                  }

                  openWithdrawModal();
                }}
                className="inline-flex min-h-14 items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-orange-500 to-[#ff5a1f] px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-orange-950/20 transition hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <FiArrowUpRight size={20} />
                Withdraw funds
              </button>

              <button
                type="button"
                onClick={() => setActiveModal("bank")}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.07] px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/[0.13]"
              >
                <FiCreditCard size={17} />
                Manage payout method
              </button>
            </div>
          </div>
        </section>

        {/* Summary cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Available to withdraw
                </p>
                <p className="mt-3 text-2xl font-black text-[#0a2e5c]">
                  {money(safeBalance)}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  Current wallet balance
                </p>
              </div>

              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#0a2e5c]">
                <FiDollarSign size={23} />
              </span>
            </div>

            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-full rounded-full bg-gradient-to-r from-[#0a2e5c] to-blue-400" />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Minimum withdrawal
                </p>
                <p className="mt-3 text-2xl font-black text-[#0a2e5c]">
                  {money(MINIMUM_WITHDRAWAL)}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  Minimum amount per request
                </p>
              </div>

              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
                <FiArrowDownLeft size={23} />
              </span>
            </div>

            <div className="mt-5 flex items-center gap-2 text-xs font-medium text-slate-500">
              <FiShield className="text-emerald-500" size={15} />
              Withdrawal limit applied
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm transition hover:shadow-md sm:col-span-2 sm:p-6 xl:col-span-1">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Payout account
                </p>
                <p className="mt-3 text-xl font-black text-[#0a2e5c]">
                  {canWithdraw ? "Connected" : "Not connected"}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  {hasBankMethod && hasStripeMethod
                    ? "Bank and Stripe"
                    : hasStripeMethod
                    ? "Stripe account"
                    : hasBankMethod
                    ? seller?.withdrawMethod?.bankName
                    : "Add a bank or Stripe account"}
                </p>
              </div>

              <span
                className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                  canWithdraw
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-amber-50 text-amber-600"
                }`}
              >
                <FiCreditCard size={23} />
              </span>
            </div>

            <button
              type="button"
              onClick={() => canWithdraw ? openWithdrawModal() : setActiveModal("bank")}
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#0a2e5c] transition hover:text-orange-600"
            >
              {canWithdraw ? "Request a payout" : "Add payout account"}
              <FiChevronRight size={15} />
            </button>
          </div>
        </section>

        {/* Payout method section */}
        <section className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:px-7">
            <div>
              <h2 className="text-lg font-extrabold text-[#0a2e5c]">
                Payout method
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Manage the bank or Stripe destination for your withdrawals.
              </p>
            </div>

            <button
              type="button"
              onClick={() => canWithdraw ? openWithdrawModal() : setActiveModal("bank")}
              className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-xl bg-[#0a2e5c] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#123d70] sm:self-auto"
            >
              {canWithdraw ? (
                <>
                  <FiArrowUpRight size={16} />
                  Withdraw
                </>
              ) : (
                <>
                  <FiPlus size={17} />
                  Add bank account
                </>
              )}
            </button>
          </div>

          <div className="p-5 sm:p-7">
            {hasBankMethod ? (
              <div className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0a2e5c] text-white shadow-lg shadow-blue-950/10">
                    <FaLandmark size={25} />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-extrabold text-[#0a2e5c]">
                        {seller?.withdrawMethod?.bankName}
                      </h3>

                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                        <FiCheckCircle size={12} />
                        Saved
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-slate-500">
                      {seller?.withdrawMethod?.bankCountry ||
                        "Bank country not provided"}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Account number
                        </p>
                        <p className="mt-1 font-mono text-sm font-bold tracking-wider text-slate-700">
                          {maskAccountNumber(
                            seller?.withdrawMethod?.bankAccountNumber
                          )}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Account holder
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-700">
                          {seller?.withdrawMethod?.bankHolderName ||
                            "Not provided"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModal("bank")}
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#0a2e5c] hover:text-[#0a2e5c]"
                  >
                    <FiCreditCard size={15} />
                    Update
                  </button>

                  <button
                    type="button"
                    aria-label="Delete payout method"
                    title="Delete payout method"
                    onClick={() => setActiveModal("delete")}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-red-500 transition hover:border-red-200 hover:bg-red-100"
                  >
                    <FiTrash2 size={17} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-5 py-10 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-[#0a2e5c] shadow-sm">
                  <FiCreditCard size={29} />
                </div>

                <h3 className="mt-5 text-lg font-extrabold text-[#0a2e5c]">
                  No payout account yet
                </h3>

                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Add your bank details to get started with withdrawals.
                  Your payout method can be managed from this dashboard.
                </p>

                <button
                  type="button"
                  onClick={() => setActiveModal("bank")}
                  className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0a2e5c] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#123d70]"
                >
                  <FiPlus size={17} />
                  Add payout method
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Stripe Connect payout method */}
        <section className="flex flex-col gap-5 rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex items-start gap-4">
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${hasStripeMethod ? "bg-violet-50 text-violet-700" : "bg-slate-100 text-slate-500"}`}>
              <FiCreditCard size={22} />
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-[#0a2e5c]">Stripe payout account</h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
                Connect Stripe securely. Stripe collects the seller verification and payout bank details; approved withdrawals transfer to the connected Stripe balance.
              </p>
              <p className={`mt-2 text-xs font-semibold ${hasStripeMethod ? "text-emerald-700" : stripeAccount?.id ? "text-amber-700" : "text-slate-400"}`}>
                {hasStripeMethod
                  ? `Ready for payouts · account ending ${String(stripeAccount.id).slice(-6)}`
                  : stripeAccount?.id
                  ? stripeAccount.transfersActive
                    ? "Stripe account verification is still needed before payouts can be enabled."
                    : stripeAccount.detailsSubmitted
                    ? "Stripe is reviewing your account or transfer capability. Refresh status or continue setup."
                    : "Stripe onboarding is incomplete. Continue setup to enable transfers and payouts."
                  : "Not connected"}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:min-w-[245px]">
            {!stripeAccount?.id && (
              <label className="text-xs font-semibold text-slate-600">
                Country where your business is registered
                <select
                  value={stripeCountry}
                  onChange={(event) => setStripeCountry(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-400"
                >
                  <option value="NG">Nigeria</option>
                  <option value="GH">Ghana</option>
                  <option value="KE">Kenya</option>
                  <option value="ZA">South Africa</option>
                  <option value="US">United States</option>
                  <option value="GB">United Kingdom</option>
                  <option value="CA">Canada</option>
                </select>
                <span className="mt-1 block font-normal text-slate-400">Choose the country used for your Stripe verification.</span>
              </label>
            )}
            <button
              type="button"
              onClick={connectStripe}
              disabled={connectingStripe}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#635bff] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#5148eb] disabled:cursor-wait disabled:opacity-60"
            >
              {connectingStripe ? <FiLoader className="animate-spin" /> : <FiCreditCard />}
              {connectingStripe
                ? "Opening Stripe..."
                : hasStripeMethod
                ? "Manage Stripe account"
                : stripeAccount?.id
                ? "Continue Stripe setup"
                : "Connect with Stripe"}
            </button>
          </div>
        </section>

        {/* Security note */}
        <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-4 sm:p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0a2e5c] shadow-sm">
            <FiShield size={19} />
          </span>

          <div>
            <h3 className="text-sm font-bold text-[#0a2e5c]">
              Protect your payout information
            </h3>
            <p className="mt-1 text-xs leading-6 text-slate-600 sm:text-sm">
              Only use bank account details you are authorized to manage.
              Your account number is masked on this page for additional
              privacy. Verify your payout details before submitting a
              withdrawal request.
            </p>
          </div>
        </div>
      </div>

      {/* Modals */}
      {activeModal && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="my-auto w-full max-w-xl overflow-hidden rounded-3xl border border-white/50 bg-white shadow-2xl shadow-black/20"
          >
            {/* Modal header */}
            <div className="relative overflow-hidden bg-[#0a2e5c] px-5 py-6 text-white sm:px-7">
              <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full border-[22px] border-white/[0.06]" />

              <div className="relative flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10">
                    {activeModal === "bank" ? (
                      <FiCreditCard size={23} />
                    ) : activeModal === "delete" ? (
                      <FiTrash2 size={23} />
                    ) : (
                      <FaWallet size={23} />
                    )}
                  </span>

                  <div>
                    <h2 className="text-xl font-extrabold sm:text-2xl">
                      {activeModal === "bank"
                        ? hasBankMethod
                          ? "Update payout method"
                          : "Add payout method"
                        : activeModal === "delete"
                        ? "Remove bank account"
                        : "Withdraw funds"}
                    </h2>

                    <p className="mt-1 text-sm leading-6 text-blue-100/80">
                      {activeModal === "bank"
                        ? "Enter your bank details below."
                        : activeModal === "delete"
                        ? "Confirm that you want to remove these details."
                        : "Choose how much you want to withdraw."}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={savingBank || submittingWithdrawal || deletingBank}
                  aria-label="Close modal"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-50"
                >
                  <FiX size={20} />
                </button>
              </div>
            </div>

            {/* Bank form */}
            {activeModal === "bank" && (
              <form
                onSubmit={handleBankSubmit}
                className="max-h-[75vh] overflow-y-auto p-5 sm:p-7"
              >
                <div className="mb-6 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5">
                  <FiLock className="mt-0.5 shrink-0 text-[#0a2e5c]" size={17} />
                  <p className="text-xs leading-5 text-slate-600">
                    Please ensure your bank details are accurate. Incorrect
                    payout information may delay your withdrawal.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {bankFields.map((field) => (
                    <div
                      key={field.name}
                      className={
                        field.name === "bankAddress" ||
                        field.name === "bankHolderName"
                          ? "sm:col-span-2"
                          : ""
                      }
                    >
                      <label
                        htmlFor={field.name}
                        className={labelClass}
                      >
                        <span className="mb-1 inline-flex items-center gap-2">
                          <span className="text-slate-400">
                            {field.icon}
                          </span>
                          {field.label}
                          <span className="text-red-500">*</span>
                        </span>
                      </label>

                      <input
                        id={field.name}
                        name={field.name}
                        type="text"
                        autoComplete={field.autoComplete}
                        maxLength={field.maxLength}
                        required
                        value={bankInfo[field.name]}
                        onChange={(e) =>
                          handleBankInput(field.name, e.target.value)
                        }
                        placeholder={field.placeholder}
                        className={inputClass}
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={savingBank}
                    className="min-h-11 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={savingBank}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0a2e5c] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#123d70] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {savingBank ? (
                      <>
                        <FiLoader className="animate-spin" size={17} />
                        Saving details...
                      </>
                    ) : (
                      <>
                        <FiCheckCircle size={17} />
                        Save payout method
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Withdrawal form */}
            {activeModal === "withdraw" && (
              <form onSubmit={withdrawHandler} className="p-5 sm:p-7">
                {!canWithdraw && (
                  <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <FiAlertCircle className="mt-0.5 shrink-0 text-amber-600" size={19} />

                    <div>
                      <p className="text-sm font-bold text-amber-900">
                        Payout method required
                      </p>
                      <p className="mt-1 text-xs leading-5 text-amber-800">
                        Add bank details or finish Stripe onboarding before requesting a withdrawal.
                      </p>

                      <button
                        type="button"
                        onClick={() => setActiveModal("bank")}
                        className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[#0a2e5c] underline underline-offset-4"
                      >
                        Add bank details
                        <FiChevronRight size={15} />
                      </button>
                    </div>
                  </div>
                )}

                {canWithdraw && (
                  <div className="mb-5 grid gap-3 sm:grid-cols-2">
                    {hasBankMethod && (
                      <button type="button" onClick={() => setSelectedPayoutMethod("bank")} className={`rounded-xl border p-3 text-left transition ${selectedPayoutMethod === "bank" ? "border-[#0a2e5c] bg-blue-50" : "border-slate-200 bg-white hover:bg-slate-50"}`}>
                        <span className="flex items-center gap-2 text-sm font-bold text-slate-800"><FaLandmark /> Bank account</span>
                        <span className="mt-1 block text-xs text-slate-500">{seller?.withdrawMethod?.bankName} · ••••{String(seller?.withdrawMethod?.bankAccountNumber || "").slice(-4)}</span>
                      </button>
                    )}
                    {hasStripeMethod && (
                      <button type="button" onClick={() => setSelectedPayoutMethod("stripe")} className={`rounded-xl border p-3 text-left transition ${selectedPayoutMethod === "stripe" ? "border-[#635bff] bg-violet-50" : "border-slate-200 bg-white hover:bg-slate-50"}`}>
                        <span className="flex items-center gap-2 text-sm font-bold text-slate-800"><FiCreditCard /> Stripe account</span>
                        <span className="mt-1 block text-xs text-slate-500">{stripeAccount.country} · ••••{String(stripeAccount.id).slice(-6)}</span>
                      </button>
                    )}
                  </div>
                )}

                <div className="rounded-2xl bg-gradient-to-br from-[#0a2e5c] to-[#16457a] p-5 text-white sm:p-6">
                  <p className="text-sm font-medium text-blue-100">
                    Available balance
                  </p>

                  <p className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                    {money(safeBalance)}
                  </p>

                  {selectedPayoutMethod === "bank" && hasBankMethod ? (
                    <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                        <FaLandmark size={19} />
                      </span>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">
                          {seller?.withdrawMethod?.bankName}
                        </p>
                        <p className="mt-0.5 text-xs text-blue-100/70">
                          Account ending in{" "}
                          {String(
                            seller?.withdrawMethod?.bankAccountNumber ?? ""
                          ).slice(-4)}
                        </p>
                      </div>

                      <FiCheckCircle
                        className="ml-auto shrink-0 text-emerald-300"
                        size={19}
                      />
                    </div>
                  ) : selectedPayoutMethod === "stripe" && hasStripeMethod ? (
                    <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10"><FiCreditCard size={19} /></span>
                      <div>
                        <p className="text-sm font-bold">Connected Stripe account</p>
                        <p className="mt-0.5 text-xs text-blue-100/70">Account ending in {String(stripeAccount.id).slice(-6)}</p>
                      </div>
                      <FiCheckCircle className="ml-auto shrink-0 text-emerald-300" size={19} />
                    </div>
                  ) : (
                    <div className="mt-5 border-t border-white/10 pt-4 text-sm text-blue-100">Choose a connected payout destination below.</div>
                  )}
                </div>

                <div className="mt-6">
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="withdrawAmount"
                      className="text-sm font-bold text-slate-700"
                    >
                      Withdrawal amount
                    </label>

                    <span className="text-xs text-slate-400">
                      Minimum {money(MINIMUM_WITHDRAWAL)}
                    </span>
                  </div>

                  <div className="relative mt-2">
                    <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-lg font-bold text-slate-400">
                      $
                    </span>

                    <input
                      id="withdrawAmount"
                      type="number"
                      min={MINIMUM_WITHDRAWAL}
                      max={safeBalance}
                      step="0.01"
                      required
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      placeholder="Enter amount"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-4 pl-9 pr-4 text-xl font-extrabold text-[#0a2e5c] outline-none transition placeholder:text-base placeholder:font-normal focus:border-[#0a2e5c] focus:bg-white focus:ring-4 focus:ring-blue-950/5"
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {[
                      {
                        label: "Minimum",
                        value: Math.min(MINIMUM_WITHDRAWAL, safeBalance),
                      },
                      { label: "Half balance", value: safeBalance / 2 },
                      { label: "Full balance", value: safeBalance },
                    ]
                      .filter((option) => option.value >= MINIMUM_WITHDRAWAL)
                      .map((option) => (
                        <button
                          key={option.label}
                          type="button"
                          onClick={() =>
                            setQuickAmount(
                              Math.min(
                                safeBalance,
                                Math.max(
                                  MINIMUM_WITHDRAWAL,
                                  Math.floor(option.value * 100) / 100
                                )
                              )
                            )
                          }
                          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-[#0a2e5c] hover:bg-blue-50 hover:text-[#0a2e5c]"
                        >
                          {option.label}
                        </button>
                      ))}
                  </div>

                  {withdrawAmount.trim() !== "" && !isAmountValid && (
                    <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-red-600">
                      <FiAlertCircle className="mt-0.5 shrink-0" size={14} />
                      Enter an amount between {money(MINIMUM_WITHDRAWAL)} and{" "}
                      {money(safeBalance)}.
                    </p>
                  )}
                </div>

                <div className="mt-5 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <FiClock className="mt-0.5 shrink-0 text-[#0a2e5c]" size={17} />

                  <p className="text-xs leading-5 text-slate-500">
                    Submitting this request does not guarantee immediate
                    payment. Processing times and any applicable fees depend
                    on your platform's withdrawal process.
                  </p>
                </div>

                <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={submittingWithdrawal}
                    className="min-h-11 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={
                      submittingWithdrawal ||
                      !isAmountValid ||
                      (selectedPayoutMethod === "bank" ? !hasBankMethod : !hasStripeMethod)
                    }
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-[#ff5a1f] px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submittingWithdrawal ? (
                      <>
                        <FiLoader className="animate-spin" size={17} />
                        Submitting request...
                      </>
                    ) : (
                      <>
                        <FiArrowUpRight size={18} />
                        Confirm withdrawal
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Delete confirmation */}
            {activeModal === "delete" && (
              <div className="p-5 sm:p-7">
                <div className="flex flex-col items-center text-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                    <FiTrash2 size={28} />
                  </span>

                  <h3 className="mt-5 text-lg font-extrabold text-[#0a2e5c]">
                    Remove this payout method?
                  </h3>

                  <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                    You are about to remove{" "}
                    <strong className="text-slate-700">
                      {seller?.withdrawMethod?.bankName}
                    </strong>{" "}
                    from your saved payout methods. You may need to add a
                    payout method again before making another withdrawal.
                  </p>
                </div>

                <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={deletingBank}
                    className="min-h-11 rounded-xl border border-slate-200 px-6 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    Keep account
                  </button>

                  <button
                    type="button"
                    onClick={deleteHandler}
                    disabled={deletingBank}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {deletingBank ? (
                      <>
                        <FiLoader className="animate-spin" size={16} />
                        Removing...
                      </>
                    ) : (
                      <>
                        <FiTrash2 size={16} />
                        Remove account
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
};

export default ShopWithDrawMoney;
