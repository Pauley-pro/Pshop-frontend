"use client";

import React, { useState } from "react";
import { FiMail, FiArrowRight, FiCheckCircle } from "react-icons/fi";

type Props = {};

const NewsLetter = (props: Props) => {
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim()) return;

    // Connect your newsletter API or backend here.
    console.log("Newsletter subscription:", email);

    setEmail("");
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#082858] via-[#0a2e5c] to-[#124a85] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      {/* Decorative background elements */}
      <div className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-orange-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-blue-400/10 blur-3xl" />

      <div className="relative mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 lg:flex-row lg:gap-12">
        {/* Newsletter information */}
        <div className="flex max-w-2xl flex-col items-center text-center lg:items-start lg:text-left">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-blue-100">
            <FiMail className="text-orange-400" size={17} />
            <span>THE PSHOP NEWSLETTER</span>
          </div>

          <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            Great deals. New arrivals.
            <br className="hidden sm:block" />
            <span className="text-orange-400"> Delivered to your inbox.</span>
          </h2>

          <p className="mt-4 max-w-xl text-sm leading-7 text-blue-100/80 sm:text-base">
            Be the first to discover exciting offers, exclusive discounts,
            trending products, and the latest updates from your favorite
            Pshop stores.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-blue-100/80 lg:justify-start">
            <span className="inline-flex items-center gap-2">
              <FiCheckCircle className="text-emerald-400" />
              Exclusive deals
            </span>
            <span className="inline-flex items-center gap-2">
              <FiCheckCircle className="text-emerald-400" />
              New arrivals
            </span>
            <span className="inline-flex items-center gap-2">
              <FiCheckCircle className="text-emerald-400" />
              No spam
            </span>
          </div>
        </div>

        {/* Subscription form */}
        <div className="w-full max-w-xl rounded-2xl border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur-xl sm:p-7 lg:max-w-md">
          <h3 className="text-xl font-bold text-white sm:text-2xl">
            Join our community
          </h3>

          <p className="mt-2 text-sm leading-6 text-blue-100/80">
            Sign up for updates and special offers from Pshop.
          </p>

          <form onSubmit={handleSubmit} className="mt-6">
            <label
              htmlFor="newsletter-email"
              className="mb-2 block text-sm font-medium text-white"
            >
              Email address
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-white/20 bg-white px-4 transition focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-400/30">
                <FiMail className="shrink-0 text-slate-400" size={19} />

                <input
                  id="newsletter-email"
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="min-w-0 w-full bg-transparent py-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-[#ff4b1f] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-950/20 transition hover:-translate-y-0.5 hover:from-orange-600 hover:to-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a2e5c] active:translate-y-0"
              >
                Subscribe
                <FiArrowRight size={17} />
              </button>
            </div>
          </form>

          <p className="mt-4 text-xs leading-5 text-blue-100/60">
            By subscribing, you agree to receive marketing emails from Pshop.
            You can unsubscribe at any time.
          </p>
        </div>
      </div>
    </section>
  );
};

export default NewsLetter;