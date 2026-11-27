"use client";

import React from "react";
import { AiOutlineCreditCard } from "react-icons/ai";
import Link from "@/lib/router-compat";

const PaymentMethods = () => (
  <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
    <h2 className="text-xl font-bold text-[#0b1e55]">Payment Methods</h2>
    <div className="mt-5 flex items-start gap-4 rounded-xl bg-orange-50 p-4 text-slate-700">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-2xl text-orange-600">
        <AiOutlineCreditCard />
      </span>
      <div>
        <h3 className="font-semibold text-[#0b1e55]">Secure checkout</h3>
        <p className="mt-1 text-sm leading-6">
          Payment options are selected during checkout. This account does not currently store payment cards.
        </p>
        <Link
          href="/"
          className="mt-3 inline-flex rounded-lg border border-orange-400 bg-white px-4 py-2 text-sm font-semibold text-orange-700 hover:bg-orange-100"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  </section>
);

export default PaymentMethods;
