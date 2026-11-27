"use client";

import { useSelector } from "react-redux";
import EventCard from "@components/Events/EventCard";
import EventCardSkeleton from "@components/Skeletons/EventCardSkeleton";
import {
  FiZap,
  FiTag,
} from "react-icons/fi";

const Events = () => {
  const { allEvents = [], allEventsLoaded = false, isLoading } = useSelector(
    (state: any) => state.events
  );

  const events = Array.isArray(allEvents) ? allEvents : [];

  const now = Date.now();

  const activeEvents = events.filter((event: any) => {
    const finishDate = event.Finish_Date ? new Date(event.Finish_Date).getTime() : 0;
    return Number.isFinite(finishDate) && finishDate > now;
  });

  if (allEventsLoaded && activeEvents.length === 0) return null;

  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-b from-white via-slate-50/70 to-white py-12 sm:py-16 lg:py-20">
      {/* Decorative background */}
      <div className="pointer-events-none absolute -right-24 top-0 -z-10 h-72 w-72 rounded-full bg-orange-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -left-24 bottom-0 -z-10 h-72 w-72 rounded-full bg-blue-200/30 blur-3xl" />

      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">
        {/* Section heading */}
        <div className="mb-9 flex flex-col gap-5 lg:mb-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-2 text-xs font-bold uppercase tracking-[0.16em] text-orange-700 sm:text-sm">
              <FiZap className="text-orange-500" />
              Limited-time offers
            </div>

            <h2
              id="featured-products-heading"
              className="text-3xl font-black leading-tight tracking-tight text-[#0a2e5c] sm:text-4xl lg:text-5xl"
            >
              Deals worth{" "}
              <span className="relative inline-block text-[#ff5a1f]">
                grabbing
                <span className="absolute -bottom-1 left-0 h-1 w-full rounded-full bg-orange-200" />
              </span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
              Discover special prices on selected products. Shop your
              favorites before these limited-time offers expire.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                <FiTag size={20} />
              </span>

              <div>
                <p className="text-xs font-medium text-slate-500">
                  Special offers
                </p>
                <p className="text-sm font-extrabold text-[#0a2e5c]">
                  {activeEvents.length}{" "}
                  {activeEvents.length === 1 ? "deal" : "deals"} available
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-2 rounded-full bg-[#0a2e5c] px-4 py-3 text-xs font-bold text-white shadow-lg shadow-blue-950/10 sm:text-sm">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>
              Deals are ticking
            </span>
          </div>
        </div>

        {/* Product grid */}
        {isLoading ? (
          <div
            role="status"
            aria-live="polite"
            aria-busy="true"
            className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            <span className="sr-only">Loading deals…</span>
            {Array.from({ length: 4 }).map((_, index) => (
              <EventCardSkeleton key={index} />
            ))}
          </div>
        ) : activeEvents.length > 0 ? (
          <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {activeEvents.map((event: any) => (
              <EventCard key={event._id} data={event} active />
            ))}
          </div>
        ) : null}

        {/* Bottom note */}
        {!isLoading && activeEvents.length > 0 && (
          <div className="mt-8 flex flex-col items-center justify-center gap-2 text-center sm:flex-row">
            <FiZap className="text-orange-500" />
            <p className="text-xs leading-6 text-slate-500 sm:text-sm">
              Limited-time prices may change when an offer expires.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default Events;
