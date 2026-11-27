"use client";

import React, { useMemo, useState } from "react";
import {
  AiOutlineCustomerService,
  AiOutlineMail,
  AiOutlineMessage,
  AiOutlinePhone,
  AiOutlineQuestionCircle,
  AiOutlineSearch,
} from "react-icons/ai";
import { IoIosArrowDown } from "react-icons/io";
import { faqData } from "../../src/static/data";

const heroImage =
  "https://res.cloudinary.com/polad/image/upload/v1793272094/Modern_Ecommerce_FAQ_Illustration_oisxty.png";

const FAQ = () => {
  const [activeTab, setActiveTab] = useState<number | null>(0);
  const [search, setSearch] = useState("");

  const visibleFaqs = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return faqData;

    return faqData.filter(
      ({ question, answer }) =>
        question.toLowerCase().includes(query) || answer.toLowerCase().includes(query),
    );
  }, [search]);

  return (
    <main className="mx-auto w-[min(92%,1440px)] py-6 md:py-8">
      <section
        aria-labelledby="faq-hero-title"
        className="relative isolate overflow-hidden rounded-2xl bg-[#eaf5ff] bg-cover bg-center px-6 py-8 shadow-sm sm:px-10 sm:py-10 lg:min-h-[236px] lg:px-16 lg:py-9"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(237, 247, 255, 0.98) 0%, rgba(237, 247, 255, 0.94) 44%, rgba(237, 247, 255, 0.22) 73%, rgba(237, 247, 255, 0.05) 100%), url("${heroImage}")`,
        }}
      >
        <div className="relative z-10 max-w-3xl">
          <p className="mb-1 text-sm font-bold uppercase tracking-[0.16em] text-orange-600">
            FAQ
          </p>
          <h1
            id="faq-hero-title"
            className="text-3xl font-extrabold leading-tight tracking-tight text-[#0a2e70] sm:text-4xl lg:text-5xl"
          >
            How can we <span className="text-orange-600">help you?</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#49638f] sm:text-base">
            Find answers to common questions about shopping, orders, payments,
            shipping, returns, and more.
          </p>

          <form
            role="search"
            onSubmit={(event) => event.preventDefault()}
            className="mt-5 flex max-w-[600px] items-center rounded-full bg-white p-1.5 shadow-md shadow-blue-900/5 ring-1 ring-white/80 focus-within:ring-2 focus-within:ring-orange-300"
          >
            <AiOutlineSearch
              className="ml-3 shrink-0 text-xl text-[#17427e]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setActiveTab(null);
              }}
              placeholder="Search FAQs (e.g. order, shipping, return...)"
              aria-label="Search frequently asked questions"
              className="h-10 min-w-0 flex-1 bg-transparent px-3 text-sm text-slate-800 outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              className="hidden rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-7 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-105 sm:block"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      <section
        aria-labelledby="faq-list-title"
        className="mx-auto mt-8 max-w-[1160px]"
      >
        <div className="mb-4">
          <h2
            id="faq-list-title"
            className="text-2xl font-bold tracking-tight text-[#0a2e70] sm:text-3xl"
          >
            Frequently Asked Questions
          </h2>
          <p className="mt-1 text-sm text-[#5c7195] sm:text-base">
            Find quick answers to the most common questions about Pshop.
          </p>
        </div>

        <div className="space-y-1.5">
          {visibleFaqs.map(({ question, answer }, index) => {
            const isActive = activeTab === index;
            const answerId = `faq-answer-${index}`;

            return (
              <article
                className={`overflow-hidden rounded-xl border bg-white transition-colors ${
                  isActive
                    ? "border-blue-200 shadow-sm shadow-blue-900/5"
                    : "border-blue-100 hover:border-blue-200"
                }`}
                key={question}
              >
                <h3>
                  <button
                    type="button"
                    aria-expanded={isActive}
                    aria-controls={answerId}
                    onClick={() => setActiveTab(isActive ? null : index)}
                    className="flex min-h-[54px] w-full items-center gap-3 px-4 py-3 text-left sm:gap-5 sm:px-5"
                  >
                    <AiOutlineQuestionCircle
                      aria-hidden="true"
                      className="shrink-0 text-[22px] text-orange-600"
                    />
                    <span className="flex-1 text-sm font-semibold text-[#092b6a] sm:text-base">
                      {question}
                    </span>
                    <IoIosArrowDown
                      aria-hidden="true"
                      className={`shrink-0 text-xl text-[#0a2e70] transition-transform ${
                        isActive ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </h3>
                {isActive && (
                  <div id={answerId} className="pb-4 pl-[52px] pr-5 sm:pl-[62px]">
                    <p className="max-w-5xl text-sm leading-6 text-[#5c7195] sm:text-[15px]">
                      {answer}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
          {visibleFaqs.length === 0 && (
            <div className="rounded-xl border border-dashed border-blue-200 bg-blue-50/60 px-5 py-10 text-center">
              <p className="font-semibold text-[#0a2e70]">No matching questions</p>
              <p className="mt-1 text-sm text-[#5c7195]">
                Try a different search, or contact our support team below.
              </p>
            </div>
          )}
        </div>
      </section>

      <section
        aria-labelledby="faq-support-title"
        className="mt-7 rounded-2xl bg-gradient-to-r from-[#f1f8ff] via-[#f7fbff] to-[#eef6ff] px-5 py-6 sm:px-8 lg:px-10"
      >
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.15fr] lg:items-center lg:gap-7">
          <div className="flex items-center gap-4 lg:border-r lg:border-blue-200 lg:pr-6">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white text-blue-600 shadow-sm">
              <AiOutlineCustomerService size={34} aria-hidden="true" />
            </span>
            <div>
              <h2
                id="faq-support-title"
                className="text-xl font-bold tracking-tight text-[#0a2e70] sm:text-2xl"
              >
                Still have questions?
              </h2>
              <p className="mt-1 text-sm text-[#5c7195]">
                Our support team is ready to help you.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 lg:border-r lg:border-blue-100 lg:pr-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-600">
              <AiOutlineMessage size={26} aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-semibold text-[#092b6a]">Live Chat</h3>
              <p className="mt-0.5 text-sm text-[#5c7195]">Chat with us in real time</p>
            </div>
          </div>

          <a
            href="mailto:support@pshop.com"
            className="flex items-center gap-3 lg:border-r lg:border-blue-100 lg:pr-5"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100/70 text-blue-600">
              <AiOutlineMail size={27} aria-hidden="true" />
            </span>
            <span>
              <span className="block font-semibold text-[#092b6a]">Email Us</span>
              <span className="mt-0.5 block text-sm text-[#5c7195]">support@pshop.com</span>
            </span>
          </a>

          <a href="tel:+18001234567" className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <AiOutlinePhone size={27} aria-hidden="true" />
            </span>
            <span>
              <span className="block font-semibold text-[#092b6a]">Call Us</span>
              <span className="mt-0.5 block text-sm leading-5 text-[#5c7195]">
                +1 (800) 123-4567<br />
                Mon – Sat, 8AM – 8PM (EST)
              </span>
            </span>
          </a>
        </div>
      </section>
    </main>
  );
};

export default FAQ;
